import { loadKnowledgeBase } from './knowledgeLoader.mjs';
import { retrieveKnowledge } from './retrievalEngine.mjs';
import { buildGideonPrompt } from './promptConfig.mjs';
import { generateGeminiReply, streamGeminiReply } from './geminiProvider.mjs';
import {
  checkRateLimit,
  extractClientKey,
  sanitizePublicError,
  validateChatPayload,
} from './securityLayer.mjs';

function formatSseEvent(eventName, payload) {
  return `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
}

function summarizePublicSources(sources = []) {
  return sources.map((s) => ({
    title: s.title,
    category: s.category,
    sections: s.headings.slice(0, 2),
  }));
}

/**
 * Core framework-agnostic chat request handler.
 * Returns a standard Web API Response (either JSON or text/event-stream).
 */
export async function handleGideonChatRequest({
  method,
  headers = {},
  body,
  env = process.env,
  fetchImpl = globalThis.fetch,
  knowledgeRoot = null,
}) {
  if (method !== 'POST') {
    return new Response(
      JSON.stringify({ code: 'METHOD_NOT_ALLOWED', error: 'Method not allowed.' }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json', Allow: 'POST' },
      }
    );
  }

  const validation = validateChatPayload(body);
  if (!validation.ok) {
    return new Response(
      JSON.stringify({ code: validation.code, error: validation.error }),
      {
        status: validation.status,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const { message, history, activeZone, sessionId, stream } = validation.data;

  // Rate limiting
  const clientKey = extractClientKey(headers, sessionId);
  const rateCheck = checkRateLimit(clientKey);
  if (!rateCheck.allowed) {
    const safeErr = sanitizePublicError({ code: 'RATE_LIMITED' });
    return new Response(
      JSON.stringify({
        code: safeErr.code,
        error: safeErr.error,
        retryAfterSec: rateCheck.retryAfterSec,
      }),
      {
        status: safeErr.status,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(rateCheck.retryAfterSec),
        },
      }
    );
  }

  // Knowledge retrieval
  let retrievalResult;
  try {
    const corpus = await loadKnowledgeBase(knowledgeRoot ? { rootDir: knowledgeRoot } : {});
    retrievalResult = retrieveKnowledge(corpus, message, {
      history,
      activeZone,
    });
  } catch {
    const safeErr = sanitizePublicError({ code: 'RETRIEVAL_ERROR' });
    return new Response(
      JSON.stringify({ code: safeErr.code, error: safeErr.error }),
      {
        status: safeErr.status,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const { systemInstruction, userMessage } = buildGideonPrompt({
    message,
    retrievalResult,
    activeZone,
  });

  const publicSources = summarizePublicSources(retrievalResult.sources);

  // Non-streaming JSON mode
  if (!stream) {
    try {
      const result = await generateGeminiReply({
        systemInstruction,
        history,
        userMessage,
        env,
        fetchImpl,
      });

      return new Response(
        JSON.stringify({
          reply: result.text,
          sources: publicSources,
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          },
        }
      );
    } catch (err) {
      const safeErr = sanitizePublicError(err);
      return new Response(
        JSON.stringify({ code: safeErr.code, error: safeErr.error }),
        {
          status: safeErr.status,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }

  // Streaming SSE mode — pre-verify stream starts cleanly before sending 200 headers
  const generator = streamGeminiReply({
    systemInstruction,
    history,
    userMessage,
    env,
    fetchImpl,
  });

  let firstChunk;
  try {
    firstChunk = await generator.next();
  } catch (err) {
    const safeErr = sanitizePublicError(err);
    return new Response(
      JSON.stringify({ code: safeErr.code, error: safeErr.error }),
      {
        status: safeErr.status,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(encoder.encode(formatSseEvent('sources', { sources: publicSources })));

        if (!firstChunk.done && firstChunk.value) {
          controller.enqueue(encoder.encode(formatSseEvent('delta', { text: firstChunk.value })));
        }

        while (true) {
          const next = await generator.next();
          if (next.done) break;
          if (next.value) {
            controller.enqueue(encoder.encode(formatSseEvent('delta', { text: next.value })));
          }
        }

        controller.enqueue(encoder.encode(formatSseEvent('done', { ok: true })));
      } catch (err) {
        const safeErr = sanitizePublicError(err);
        controller.enqueue(
          encoder.encode(formatSseEvent('error', { code: safeErr.code, error: safeErr.error }))
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
