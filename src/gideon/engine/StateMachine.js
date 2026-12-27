import { GIDEON_STATES } from '../config/behaviourConfig';

const ALLOWED_TRANSITIONS = {
  [GIDEON_STATES.IDLE]: [
    GIDEON_STATES.WALKING,
    GIDEON_STATES.LOOKING,
    GIDEON_STATES.THINKING,
    GIDEON_STATES.RESTING,
    GIDEON_STATES.SLEEPING,
    GIDEON_STATES.GREETING,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.WALKING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.LOOKING,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.LOOKING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.WALKING,
    GIDEON_STATES.THINKING,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.THINKING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.WALKING,
    GIDEON_STATES.LOOKING,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.RESTING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.SLEEPING,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.SLEEPING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.GREETING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.INTERACTING,
  ],
  [GIDEON_STATES.INTERACTING]: [
    GIDEON_STATES.IDLE,
    GIDEON_STATES.WALKING,
    GIDEON_STATES.LOOKING,
    GIDEON_STATES.THINKING,
    GIDEON_STATES.RESTING,
    GIDEON_STATES.SLEEPING,
  ],
};

const AUTONOMOUS_STATES = new Set([
  GIDEON_STATES.IDLE,
  GIDEON_STATES.WALKING,
  GIDEON_STATES.LOOKING,
  GIDEON_STATES.THINKING,
  GIDEON_STATES.RESTING,
  GIDEON_STATES.SLEEPING,
]);

export class StateMachine {
  constructor(initialState = GIDEON_STATES.IDLE) {
    this.currentState = initialState;
    this.previousAutonomousState = initialState;
    this.stateEnteredAt = performance.now();
    this.listeners = new Set();
  }

  getState() {
    return this.currentState;
  }

  getPreviousAutonomousState() {
    return this.previousAutonomousState;
  }

  canTransition(nextState) {
    if (nextState === this.currentState) return false;
    const allowed = ALLOWED_TRANSITIONS[this.currentState];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transition(nextState, meta = {}) {
    if (!this.canTransition(nextState)) {
      return false;
    }

    const prevState = this.currentState;

    // Remember autonomous state before entering INTERACTING or GREETING
    if (
      (nextState === GIDEON_STATES.INTERACTING || nextState === GIDEON_STATES.GREETING) &&
      AUTONOMOUS_STATES.has(prevState)
    ) {
      this.previousAutonomousState = prevState;
    }

    this.currentState = nextState;
    this.stateEnteredAt = performance.now();

    const event = {
      from: prevState,
      to: nextState,
      previousAutonomousState: this.previousAutonomousState,
      meta,
      timestamp: this.stateEnteredAt,
    };

    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (err) {
        console.error('[Gideon StateMachine] listener error:', err);
      }
    });

    return true;
  }

  resumePreviousAutonomous(meta = {}) {
    if (this.currentState !== GIDEON_STATES.INTERACTING && this.currentState !== GIDEON_STATES.GREETING) {
      return false;
    }

    const target = AUTONOMOUS_STATES.has(this.previousAutonomousState)
      ? this.previousAutonomousState
      : GIDEON_STATES.IDLE;

    // If transitioning from GREETING, only IDLE is directly allowed unless we step via IDLE
    if (!this.canTransition(target)) {
      return this.transition(GIDEON_STATES.IDLE, { ...meta, resumedFrom: this.currentState });
    }

    return this.transition(target, { ...meta, resumed: true });
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
