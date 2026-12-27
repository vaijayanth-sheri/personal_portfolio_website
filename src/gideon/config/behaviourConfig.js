export const GIDEON_STATES = {
  IDLE: 'IDLE',
  WALKING: 'WALKING',
  LOOKING: 'LOOKING',
  THINKING: 'THINKING',
  RESTING: 'RESTING',
  INTERACTING: 'INTERACTING',
  GREETING: 'GREETING',
  SLEEPING: 'SLEEPING',
};

export const behaviourConfig = {
  timing: {
    minIdleDuration: 4000,
    maxIdleDuration: 12000,
    minWalkInterval: 8000,
    maxWalkInterval: 20000,
    minRestDuration: 5000,
    maxRestDuration: 12000,
    minLookDuration: 2600,
    maxLookDuration: 5200,
    minThinkDuration: 2800,
    maxThinkDuration: 5000,
    minSleepDuration: 6000,
    maxSleepDuration: 13000,
    maxAutonomousActionDuration: 15000,
    greetingDuration: 2400,
    scrollPauseDuration: 1800,
    turnDuration: 220,
    sleepChanceAfterRest: 0.3,
    thinkChanceWhenLooking: 0.25,
  },

  // Configurable autonomous decision weights (independent of FSM)
  weights: {
    stayIdle: 45,
    explore: 30,
    lookAround: 15,
    rest: 10,
  },

  awareness: {
    cursorApproachRadius: 170,
    cursorLeaveRadius: 230,
    cursorThrottleMs: 60,
    scrollMeaningfulDelta: 110,
    scrollDebounceMs: 180,
    enableContextualBubbles: true,
    contextualBubbleCooldownMs: 32000,
    contextualBubbleDurationMs: 4200,
  },

  contextualHints: {
    home: [
      'Welcome to Sheri’s energy console!',
      'Click me anytime if you want a quick tour.',
    ],
    projects: [
      'Lots of energy & data tools here — ask me for highlights!',
      'Solar AutoLayout and GridAware are great places to start.',
    ],
    capabilities: [
      'PyPSA, PostgreSQL, OEMOF, full-stack tools — quite a stack.',
      'Need a quick summary of Sheri’s skills? Click me!',
    ],
    skills: [
      'From utility SQL pipelines to renewable modelling tools.',
    ],
    about: [
      'From Hyderabad to Germany — energy systems all the way.',
      'Currently working on utility asset simulation at SWM!',
    ],
    experience: [
      'Utility infrastructure data & asset simulation in action.',
    ],
    lab: [
      'Experimental builds live here — handle with curiosity!',
    ],
    contact: [
      'Open to full-time roles & energy collaborations!',
    ],
  },
};
