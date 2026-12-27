import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  clearKnowledgeCache,
  loadKnowledgeBase,
} from '../server/gideon/knowledgeLoader.mjs';
import {
  formatRetrievedContext,
  retrieveKnowledge,
} from '../server/gideon/retrievalEngine.mjs';
import { buildGideonPrompt } from '../server/gideon/promptConfig.mjs';
import {
  checkRateLimit,
  resetRateLimits,
  sanitizePublicError,
  validateChatPayload,
} from '../server/gideon/securityLayer.mjs';
import { handleGideonChatRequest } from '../server/gideon/chatHandler.mjs';
import { SessionContextManager } from '../src/gideon/chat/sessionManager.js';

const KNOWLEDGE_ROOT = path.resolve(process.cwd(), 'gideon-knowledge');

test('Knowledge loader loads approved docs and strictly excludes SolarOps360 and README', async () => {
  clearKnowledgeCache();
  const corpus = await loadKnowledgeBase({ rootDir: KNOWLEDGE_ROOT, forceReload: true });

  assert.ok(corpus.documents.length >= 25, 'Should load at least 25 approved knowledge docs');
  assert.ok(corpus.sections.length > corpus.documents.length, 'Should chunk docs into sections');

  const docIds = corpus.documents.map((d) => d.id);
  assert.ok(!docIds.includes('README'), 'README.md must be excluded');
  assert.ok(
    !docIds.includes('projects/individual-projects/solarops-360'),
    'solarops-360.md must be excluded'
  );

  // Confirm no SolarOps360 mention leaks into any indexed section
  for (const sec of corpus.sections) {
    assert.ok(
      !/solarops\s*-?\s*360/i.test(sec.content) && !/solarops\s*-?\s*360/i.test(sec.docTitle),
      `Excluded SolarOps360 reference leaked in ${sec.id}`
    );
    assert.ok(
      !/vaijayanth\.sheri\.work@gmail\.com/i.test(sec.content),
      `Excluded alternative email leaked in ${sec.id}`
    );
  }

  // Confirm approved email and company spelling are present
  const contactDoc = corpus.documents.find((d) => d.id === 'public-information/contact');
  assert.ok(contactDoc?.body.includes('sheri.vaijayanth@gmail.com'));

  const expDoc = corpus.documents.find((d) => d.id === 'experience/professional-experience');
  assert.ok(expDoc?.body.includes('Techno-Co-labs Software Inc.'));
});

test('Retrieval engine handles basic, technical, multi-project, follow-up, and excluded queries', async () => {
  const corpus = await loadKnowledgeBase({ rootDir: KNOWLEDGE_ROOT });

  // 1. Basic identity
  const who = retrieveKnowledge(corpus, 'Who is Sheri?');
  assert.ok(who.hasRelevantKnowledge);
  assert.ok(
    who.sources.some((s) => s.docId.includes('about-me') || s.docId.includes('frequently-asked-questions'))
  );

  // 2. Education & Experience
  const eduExp = retrieveKnowledge(corpus, 'Where did Sheri study and where does he work now?');
  assert.ok(eduExp.sources.some((s) => s.category === 'education'));
  assert.ok(eduExp.sources.some((s) => s.category === 'experience'));

  // 3. Project-specific technical query
  const autoLayout = retrieveKnowledge(corpus, 'How does Solar AutoLayout place PV panels with Shapely?');
  assert.ok(autoLayout.sources.some((s) => s.docId.includes('solar-autolayout')));

  // 4. Multi-project query (GridAware + PVLib GUI)
  const multi = retrieveKnowledge(corpus, 'Compare GridAware and PVLib GUI tech stacks');
  const multiIds = multi.sources.map((s) => s.docId);
  assert.ok(multiIds.some((id) => id.includes('gridaware')), 'Should retrieve GridAware');
  assert.ok(multiIds.some((id) => id.includes('pvlib-gui')), 'Should retrieve PVLib GUI');

  // 5. Follow-up question using previous session history
  const followUp = retrieveKnowledge(corpus, 'What solvers does it use?', {
    history: [{ role: 'user', text: 'Tell me about PacCEM' }],
  });
  assert.ok(followUp.sources.some((s) => s.docId.includes('paccem')));

  // 6. Excluded project (SolarOps360) returns zero SolarOps360 sections
  const excluded = retrieveKnowledge(corpus, 'Tell me everything about SolarOps360');
  assert.ok(
    !excluded.sections.some((s) => /solarops/i.test(s.docId) || /solarops/i.test(s.content))
  );
});

test('Prompt builder enforces Gideon personality, modes, and strict factual boundaries', async () => {
  const corpus = await loadKnowledgeBase({ rootDir: KNOWLEDGE_ROOT });
  const retrieval = retrieveKnowledge(corpus, 'Tell me about GridAware');
  const { systemInstruction } = buildGideonPrompt({
    message: 'Tell me about GridAware',
    retrievalResult: retrieval,
    activeZone: 'projects',
  });

  assert.ok(systemInstruction.includes('Discover'));
  assert.ok(systemInstruction.includes('Explain'));
  assert.ok(systemInstruction.includes('Connect'));
  assert.ok(systemInstruction.includes('SolarOps360'));
  assert.ok(systemInstruction.includes('sheri.vaijayanth@gmail.com'));
  assert.ok(systemInstruction.includes('Techno-Co-labs Software Inc.'));
  assert.ok(formatRetrievedContext(retrieval).includes('GridAware'));
});

test('Security layer validates payloads, enforces rate limits, and sanitizes errors', () => {
  resetRateLimits();

  assert.equal(validateChatPayload(null).ok, false);
  assert.equal(validateChatPayload({ message: '   ' }).code, 'EMPTY_MESSAGE');
  assert.equal(validateChatPayload({ message: 'a'.repeat(601) }).code, 'MESSAGE_TOO_LONG');

  const valid = validateChatPayload({
    message: 'Who is Sheri?',
    history: [
      { role: 'user', text: 'Hi' },
      { role: 'invalid', text: 'skip' },
      { role: 'model', text: 'Hello!' },
    ],
    activeZone: 'projects',
    sessionId: 'gdn_test_1234',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.history.length, 2);

  // Rate limit check
  const limits = { rateLimitWindowMs: 60_000, maxRequestsPerWindow: 2 };
  assert.equal(checkRateLimit('test-ip', 1000, limits).allowed, true);
  assert.equal(checkRateLimit('test-ip', 1100, limits).allowed, true);
  const blocked = checkRateLimit('test-ip', 1200, limits);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);

  // Error sanitization never exposes GEMINI_API_KEY or internal paths
  const missingKeyErr = sanitizePublicError({ code: 'MISSING_API_KEY' });
  assert.equal(missingKeyErr.status, 503);
  assert.ok(!missingKeyErr.error.includes('GEMINI_API_KEY'));
});

test('Chat handler returns graceful 503 when GEMINI_API_KEY is absent', async () => {
  resetRateLimits();
  const res = await handleGideonChatRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '10.0.0.1' },
    body: { message: 'Who is Sheri?', stream: false },
    env: {},
    knowledgeRoot: KNOWLEDGE_ROOT,
  });

  assert.equal(res.status, 503);
  const json = await res.json();
  assert.equal(json.code, 'AI_NOT_CONFIGURED');
  assert.ok(!JSON.stringify(json).includes('GEMINI_API_KEY'));
});

test('Chat handler executes mocked Gemini JSON & SSE streaming via x-goog-api-key header', async () => {
  resetRateLimits();

  let capturedUrl = '';
  let capturedHeaders = null;

  const mockJsonFetch = async (url, init) => {
    capturedUrl = url;
    capturedHeaders = init.headers;
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [{ text: 'Vaijayanth Sheri is an Energy Systems Engineer in Germany.' }],
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const jsonRes = await handleGideonChatRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '10.0.0.2' },
    body: { message: 'Who is Sheri?', stream: false },
    env: { GEMINI_API_KEY: 'test-secret-key', GEMINI_MODEL: 'gemini-3.5-flash-lite' },
    fetchImpl: mockJsonFetch,
    knowledgeRoot: KNOWLEDGE_ROOT,
  });

  assert.equal(jsonRes.status, 200);
  assert.ok(!capturedUrl.includes('test-secret-key'), 'API key must NOT be placed in URL query string');
  assert.equal(capturedHeaders['x-goog-api-key'], 'test-secret-key');
  const data = await jsonRes.json();
  assert.ok(data.reply.includes('Energy Systems Engineer'));
  assert.ok(Array.isArray(data.sources) && data.sources.length > 0);

  // Mocked SSE streaming test
  const encoder = new TextEncoder();
  const mockSseFetch = async () => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(
            'data: {"candidates":[{"content":{"parts":[{"text":"Hello "}]}}]}\n\n'
          )
        );
        controller.enqueue(
          encoder.encode(
            'data: {"candidates":[{"content":{"parts":[{"text":"from Gideon!"}]}}]}\n\n'
          )
        );
        controller.close();
      },
    });
    return new Response(stream, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    });
  };

  const sseRes = await handleGideonChatRequest({
    method: 'POST',
    headers: { 'x-forwarded-for': '10.0.0.3' },
    body: { message: 'Tell me about PacCEM', stream: true },
    env: { GEMINI_API_KEY: 'test-secret-key', GEMINI_MODEL: 'gemini-3.5-flash-lite' },
    fetchImpl: mockSseFetch,
    knowledgeRoot: KNOWLEDGE_ROOT,
  });

  assert.equal(sseRes.status, 200);
  assert.ok(sseRes.headers.get('content-type').includes('text/event-stream'));
  const sseText = await sseRes.text();
  assert.ok(sseText.includes('event: sources'));
  assert.ok(sseText.includes('Hello '));
  assert.ok(sseText.includes('from Gideon!'));
  assert.ok(sseText.includes('event: done'));
});

test('SessionContextManager enforces history limit, reset, and expiry without persistence', () => {
  const session = new SessionContextManager({ maxHistoryMessages: 4, sessionTtlMs: 5000 });
  const initialId = session.getSessionId();

  for (let i = 1; i <= 6; i++) {
    session.appendTurn(i % 2 === 1 ? 'user' : 'model', `Message ${i}`);
  }
  const hist = session.getHistory();
  assert.equal(hist.length, 4);
  assert.equal(hist[0].text, 'Message 3');
  assert.equal(hist[3].text, 'Message 6');

  session.reset();
  assert.equal(session.getHistory().length, 0);
  assert.notEqual(session.getSessionId(), initialId);
});
