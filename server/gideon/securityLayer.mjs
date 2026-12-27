export const SECURITY_LIMITS = {
  maxMessageLength: 600,
  maxHistoryMessages: 12,
  maxHistoryMessageLength: 800,
  rateLimitWindowMs: 60_000,
  maxRequestsPerWindow: 14,
  maxSessionIdLength: 64,
};

// Lightweight in-memory sliding-window rate limiter (per serverless warm instance)
const requestLog = new Map();

function pruneOldEntries(now) {
  if (requestLog.size > 500) {
    for (const [key, timestamps] of requestLog.entries()) {
      const fresh = timestamps.filter((t) => now - t < SECURITY_LIMITS.rateLimitWindowMs);
      if (fresh.length === 0) requestLog.delete(key);
      else requestLog.set(key, fresh);
    }
  }
}

export function checkRateLimit(clientKey, now = Date.now(), limits = SECURITY_LIMITS) {
  pruneOldEntries(now);
  const key = clientKey || 'anonymous';
  const existing = requestLog.get(key) || [];
  const recent = existing.filter((t) => now - t < limits.rateLimitWindowMs);

  if (recent.length >= limits.maxRequestsPerWindow) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((limits.rateLimitWindowMs - (now - oldest)) / 1000));
    requestLog.set(key, recent);
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  recent.push(now);
  requestLog.set(key, recent);
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: limits.maxRequestsPerWindow - recent.length,
  };
}

export function resetRateLimits() {
  requestLog.clear();
}

export function extractClientKey(headers = {}, sessionId = '') {
  const forwarded = headers['x-nf-client-connection-ip']
    || headers['x-forwarded-for']
    || headers['client-ip']
    || '';
  const ip = String(forwarded).split(',')[0].trim() || 'local';
  const safeSession = typeof sessionId === 'string'
    ? sessionId.slice(0, SECURITY_LIMITS.maxSessionIdLength)
    : '';
  return safeSession ? `${ip}:${safeSession}` : ip;
}

/**
 * Validate and sanitize incoming chat payloads.
 */
export function validateChatPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, code: 'INVALID_REQUEST', error: 'Invalid request format.' };
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    return { ok: false, status: 400, code: 'EMPTY_MESSAGE', error: 'Please type a question for Gideon first.' };
  }

  if (rawMessage.length > SECURITY_LIMITS.maxMessageLength) {
    return {
      ok: false,
      status: 400,
      code: 'MESSAGE_TOO_LONG',
      error: `Please keep your message under ${SECURITY_LIMITS.maxMessageLength} characters.`,
    };
  }

  // Sanitize session history
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const sanitizedHistory = rawHistory
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .slice(-SECURITY_LIMITS.maxHistoryMessages)
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, SECURITY_LIMITS.maxHistoryMessageLength),
    }));

  const activeZone =
    typeof body.activeZone === 'string' && /^[a-z0-9_-]{1,32}$/i.test(body.activeZone)
      ? body.activeZone.toLowerCase()
      : null;

  const sessionId =
    typeof body.sessionId === 'string' && /^[a-z0-9_-]{4,64}$/i.test(body.sessionId)
      ? body.sessionId
      : '';

  const stream = body.stream !== false;

  return {
    ok: true,
    data: {
      message: rawMessage,
      history: sanitizedHistory,
      activeZone,
      sessionId,
      stream,
    },
  };
}

/**
 * Convert internal or upstream provider errors into safe, visitor-friendly messages
 * without exposing API keys, stack traces, or internal configuration.
 */
export function sanitizePublicError(err) {
  const code = err?.code || 'INTERNAL_ERROR';

  switch (code) {
    case 'MISSING_API_KEY':
      return {
        status: 503,
        code: 'AI_NOT_CONFIGURED',
        error: "Gideon's AI brain isn't connected yet. You can still explore Sheri's portfolio or reach him at sheri.vaijayanth@gmail.com!",
      };
    case 'QUOTA_EXCEEDED':
      return {
        status: 429,
        code: 'QUOTA_EXCEEDED',
        error: "I've reached my AI thinking limit for the moment. Please try again in a minute, or explore the portfolio directly!",
      };
    case 'RATE_LIMITED':
      return {
        status: 429,
        code: 'RATE_LIMITED',
        error: 'Whoa, slow down a bit! Give me a few seconds before sending the next question.',
      };
    case 'UPSTREAM_UNAVAILABLE':
      return {
        status: 503,
        code: 'AI_UNAVAILABLE',
        error: "My AI connection is taking a quick breather right now. Please try again shortly — I'm still here on the page!",
      };
    case 'RETRIEVAL_ERROR':
      return {
        status: 500,
        code: 'RETRIEVAL_ERROR',
        error: "I had trouble checking my notes just now. Please try asking again in a moment.",
      };
    default:
      return {
        status: 500,
        code: 'CHAT_ERROR',
        error: 'Something went sideways while thinking about that. Please try again in a moment!',
      };
  }
}
