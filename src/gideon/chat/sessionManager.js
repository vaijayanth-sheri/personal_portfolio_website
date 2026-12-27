export const SESSION_CONFIG = {
  maxHistoryMessages: 12,
  sessionTtlMs: 30 * 60 * 1000, // 30 minutes idle expiry
};

function generateSessionId() {
  const rand = Math.random().toString(36).slice(2, 10);
  return `gdn_${Date.now().toString(36)}_${rand}`;
}

/**
 * In-memory, session-only conversation context manager.
 * Intentionally does NOT persist across browser sessions or store visitor profiles.
 */
export class SessionContextManager {
  constructor(config = SESSION_CONFIG) {
    this.config = { ...SESSION_CONFIG, ...config };
    this.sessionId = generateSessionId();
    this.lastActivityAt = Date.now();
    this.history = []; // [{ role: 'user' | 'model', text: string }]
  }

  _ensureFreshSession() {
    const now = Date.now();
    if (now - this.lastActivityAt > this.config.sessionTtlMs) {
      this.reset();
    }
    this.lastActivityAt = now;
  }

  getSessionId() {
    this._ensureFreshSession();
    return this.sessionId;
  }

  getHistory() {
    this._ensureFreshSession();
    return this.history.slice(-this.config.maxHistoryMessages);
  }

  appendTurn(role, text) {
    this._ensureFreshSession();
    if ((role !== 'user' && role !== 'model') || typeof text !== 'string') return;
    const trimmed = text.trim();
    if (!trimmed) return;

    this.history.push({ role, text: trimmed });
    if (this.history.length > this.config.maxHistoryMessages) {
      this.history = this.history.slice(-this.config.maxHistoryMessages);
    }
  }

  reset() {
    this.sessionId = generateSessionId();
    this.lastActivityAt = Date.now();
    this.history = [];
  }
}
