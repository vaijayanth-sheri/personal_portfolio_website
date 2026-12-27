import { SessionContextManager } from '../chat/sessionManager';
import { ConversationController } from '../chat/conversationController';

export const GIDEON_GREETING =
  "Hey! I'm Gideon. Welcome! I'm Sheri's little companion. Curious about him or his projects? Ask away!";

export const GIDEON_STARTERS = [
  { id: 'who-is-sheri', label: 'Who is Sheri?' },
  { id: 'what-he-works-on', label: 'What does he work on?' },
  { id: 'show-projects', label: 'Show me his projects.' },
  { id: 'engineering-exp', label: 'Tell me about his engineering experience.' },
];

export class InteractionManager {
  constructor({ onNavigate, controller, sessionManager } = {}) {
    this.onNavigate = onNavigate;
    this.controller = controller || new ConversationController();
    this.session = sessionManager || new SessionContextManager();

    this.isOpen = false;
    this.isLoading = false;
    this.error = null;
    this.messages = [
      {
        id: 'welcome',
        sender: 'gideon',
        text: GIDEON_GREETING,
        sources: [],
        isStreaming: false,
      },
    ];
    this.listeners = new Set();
  }

  getSnapshot() {
    return {
      isOpen: this.isOpen,
      isLoading: this.isLoading,
      error: this.error,
      messages: this.messages,
      starters: GIDEON_STARTERS,
    };
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this._emit();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._emit();
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  clearError() {
    if (!this.error) return;
    this.error = null;
    this._emit();
  }

  async sendMessage(text, { activeZone = null } = {}) {
    const trimmed = typeof text === 'string' ? text.trim() : '';
    if (!trimmed) {
      this.error = 'Please type a question for Gideon first.';
      this._emit();
      return;
    }

    if (this.isLoading) return;

    this.error = null;
    this.isLoading = true;

    const now = Date.now();
    const userMsgId = `visitor-${now}`;
    const gideonMsgId = `gideon-${now + 1}`;
    const historyBeforeSend = this.session.getHistory();

    this.messages = [
      ...this.messages,
      {
        id: userMsgId,
        sender: 'visitor',
        text: trimmed,
        sources: [],
        isStreaming: false,
      },
      {
        id: gideonMsgId,
        sender: 'gideon',
        text: '',
        sources: [],
        isStreaming: true,
      },
    ];
    this._emit();

    const updateGideonMsg = (updater) => {
      this.messages = this.messages.map((m) => (m.id === gideonMsgId ? updater(m) : m));
      this._emit();
    };

    const result = await this.controller.sendMessage({
      message: trimmed,
      history: historyBeforeSend,
      activeZone,
      sessionId: this.session.getSessionId(),
      onSources: (sources) => {
        updateGideonMsg((m) => ({ ...m, sources }));
      },
      onDelta: (chunk) => {
        updateGideonMsg((m) => ({ ...m, text: m.text + chunk }));
      },
    });

    this.isLoading = false;

    if (result.aborted) {
      return;
    }

    if (!result.ok) {
      // Remove empty streaming placeholder and show graceful error message
      this.messages = this.messages.filter((m) => m.id !== gideonMsgId);
      this.error = result.error || 'Something went wrong. Please try again.';
      this._emit();
      return;
    }

    const finalText =
      result.text || "Hmm, I didn't get a clear answer back. Could you try rephrasing that?";

    updateGideonMsg((m) => ({
      ...m,
      text: finalText,
      sources: result.sources || m.sources,
      isStreaming: false,
    }));

    this.session.appendTurn('user', trimmed);
    this.session.appendTurn('model', finalText);

    if (result.partialError) {
      this.error = result.partialError;
      this._emit();
    }
  }

  navigateTo(route) {
    if (route && this.onNavigate) {
      this.onNavigate(route);
    }
  }

  resetConversation() {
    this.controller.abort();
    this.session.reset();
    this.isLoading = false;
    this.error = null;
    this.messages = [
      {
        id: 'welcome',
        sender: 'gideon',
        text: GIDEON_GREETING,
        sources: [],
        isStreaming: false,
      },
    ];
    this._emit();
  }

  destroy() {
    this.controller.abort();
    this.listeners.clear();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }
}
