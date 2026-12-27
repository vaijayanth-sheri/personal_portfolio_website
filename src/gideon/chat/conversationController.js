const CHAT_ENDPOINT = '/api/gideon/chat';
export const MAX_VISITOR_MESSAGE_LENGTH = 600;

/**
 * Client-side conversation controller for Gideon V2.
 * Communicates with the serverless /api/gideon/chat endpoint via SSE streaming
 * (with automatic JSON fallback) and normalizes all network/provider errors.
 */
export class ConversationController {
  constructor({ endpoint = CHAT_ENDPOINT, fetchImpl } = {}) {
    this.endpoint = endpoint;
    this.fetchImpl = fetchImpl || ((...args) => window.fetch(...args));
    this.activeAbortController = null;
  }

  abort() {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
  }

  async sendMessage({
    message,
    history = [],
    activeZone = null,
    sessionId = '',
    onSources,
    onDelta,
  }) {
    const trimmed = typeof message === 'string' ? message.trim() : '';
    if (!trimmed) {
      return {
        ok: false,
        code: 'EMPTY_MESSAGE',
        error: 'Please type a question for Gideon first.',
      };
    }

    if (trimmed.length > MAX_VISITOR_MESSAGE_LENGTH) {
      return {
        ok: false,
        code: 'MESSAGE_TOO_LONG',
        error: `Please keep your message under ${MAX_VISITOR_MESSAGE_LENGTH} characters.`,
      };
    }

    this.abort();
    const abortController = new AbortController();
    this.activeAbortController = abortController;

    let response;
    try {
      response = await this.fetchImpl(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          history,
          activeZone,
          sessionId,
          stream: true,
        }),
        signal: abortController.signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { ok: false, aborted: true, code: 'ABORTED', error: '' };
      }
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: "I couldn't reach my AI service right now. Check your connection and try again — I'm still here!",
      };
    } finally {
      if (this.activeAbortController === abortController) {
        this.activeAbortController = null;
      }
    }

    const contentType = response.headers.get('content-type') || '';

    // Handle non-200 or plain JSON responses
    if (!response.ok || contentType.includes('application/json')) {
      try {
        const data = await response.json();
        if (response.ok && typeof data.reply === 'string') {
          if (Array.isArray(data.sources)) onSources?.(data.sources);
          onDelta?.(data.reply);
          return {
            ok: true,
            text: data.reply,
            sources: Array.isArray(data.sources) ? data.sources : [],
          };
        }
        return {
          ok: false,
          code: data.code || 'CHAT_ERROR',
          error:
            data.error ||
            "My AI connection hit a snag just now. Please try again in a moment!",
        };
      } catch {
        return {
          ok: false,
          code: 'CHAT_ERROR',
          error: "My AI connection hit a snag just now. Please try again in a moment!",
        };
      }
    }

    // Parse SSE stream (event: sources | delta | done | error)
    if (!response.body) {
      return {
        ok: false,
        code: 'STREAM_ERROR',
        error: 'Unable to read response stream. Please try again.',
      };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulatedText = '';
    let collectedSources = [];
    let streamError = null;

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const rawEvent of events) {
          let eventName = 'message';
          let dataStr = '';

          for (const line of rawEvent.split('\n')) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataStr += line.slice(5).trim();
            }
          }

          if (!dataStr) continue;
          let payload;
          try {
            payload = JSON.parse(dataStr);
          } catch {
            continue;
          }

          if (eventName === 'sources' && Array.isArray(payload.sources)) {
            collectedSources = payload.sources;
            onSources?.(collectedSources);
          } else if (eventName === 'delta' && typeof payload.text === 'string') {
            accumulatedText += payload.text;
            onDelta?.(payload.text);
          } else if (eventName === 'error') {
            streamError = {
              code: payload.code || 'STREAM_ERROR',
              error: payload.error || 'Something went wrong while responding.',
            };
          }
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { ok: false, aborted: true, code: 'ABORTED', error: '' };
      }
      streamError = {
        code: 'NETWORK_ERROR',
        error: 'The connection dropped mid-reply. Please try asking again!',
      };
    } finally {
      reader.releaseLock();
    }

    if (streamError && !accumulatedText) {
      return { ok: false, ...streamError };
    }

    return {
      ok: true,
      text: accumulatedText.trim(),
      sources: collectedSources,
      partialError: streamError ? streamError.error : null,
    };
  }
}
