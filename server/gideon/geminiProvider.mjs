const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function getGeminiConfig(env = process.env) {
  return {
    apiKey: env.GEMINI_API_KEY || '',
    model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    maxOutputTokens: Number(env.GIDEON_MAX_OUTPUT_TOKENS) || 650,
    temperature: Number(env.GIDEON_TEMPERATURE ?? 0.45),
  };
}

function buildRequestBody({ systemInstruction, history, userMessage, maxOutputTokens, temperature }) {
  const contents = [
    ...history.map((msg) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  return {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature,
      maxOutputTokens,
      topP: 0.9,
    },
  };
}

function createProviderError(code, message, status) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  return err;
}

function mapHttpError(status) {
  if (status === 429) {
    return createProviderError('QUOTA_EXCEEDED', 'Gemini API quota exceeded', 429);
  }
  if (status === 503 || status === 502 || status === 504) {
    return createProviderError('UPSTREAM_UNAVAILABLE', 'Gemini service temporarily unavailable', 503);
  }
  return createProviderError('UPSTREAM_ERROR', `Gemini API request failed (${status})`, status);
}

/**
 * Non-streaming call to Google Gemini generateContent REST API.
 */
export async function generateGeminiReply({
  systemInstruction,
  history = [],
  userMessage,
  env = process.env,
  fetchImpl = globalThis.fetch,
}) {
  const cfg = getGeminiConfig(env);
  if (!cfg.apiKey) {
    throw createProviderError('MISSING_API_KEY', 'GEMINI_API_KEY is not configured', 503);
  }

  const url = `${GEMINI_API_BASE}/${encodeURIComponent(cfg.model)}:generateContent`;
  const payload = buildRequestBody({
    systemInstruction,
    history,
    userMessage,
    maxOutputTokens: cfg.maxOutputTokens,
    temperature: cfg.temperature,
  });

  let response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': cfg.apiKey,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw createProviderError('UPSTREAM_UNAVAILABLE', 'Network error contacting Gemini API', 503);
  }

  if (!response.ok) {
    throw mapHttpError(response.status);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts
    .map((p) => (typeof p.text === 'string' ? p.text : ''))
    .join('')
    .trim();

  if (!text) {
    throw createProviderError('UPSTREAM_ERROR', 'Empty response from Gemini API', 502);
  }

  return {
    text,
    model: cfg.model,
    usage: data?.usageMetadata || null,
  };
}

/**
 * Streaming call to Google Gemini streamGenerateContent?alt=sse REST API.
 * Yields incremental text chunks as an async generator.
 */
export async function* streamGeminiReply({
  systemInstruction,
  history = [],
  userMessage,
  env = process.env,
  fetchImpl = globalThis.fetch,
}) {
  const cfg = getGeminiConfig(env);
  if (!cfg.apiKey) {
    throw createProviderError('MISSING_API_KEY', 'GEMINI_API_KEY is not configured', 503);
  }

  const url = `${GEMINI_API_BASE}/${encodeURIComponent(cfg.model)}:streamGenerateContent?alt=sse`;
  const payload = buildRequestBody({
    systemInstruction,
    history,
    userMessage,
    maxOutputTokens: cfg.maxOutputTokens,
    temperature: cfg.temperature,
  });

  let response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': cfg.apiKey,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw createProviderError('UPSTREAM_UNAVAILABLE', 'Network error contacting Gemini API', 503);
  }

  if (!response.ok) {
    throw mapHttpError(response.status);
  }

  if (!response.body) {
    throw createProviderError('UPSTREAM_ERROR', 'Streaming body unavailable', 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(jsonStr);
          const parts = parsed?.candidates?.[0]?.content?.parts || [];
          const chunkText = parts
            .map((p) => (typeof p.text === 'string' ? p.text : ''))
            .join('');
          if (chunkText) {
            yield chunkText;
          }
        } catch {
          // Ignore partial or malformed SSE JSON lines
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
