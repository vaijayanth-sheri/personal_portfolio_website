import { GIDEON_STATES } from '../config/behaviourConfig';

export const ANIMATION_NAMES = {
  IDLE: 'idle',
  BLINK: 'blink',
  WALK: 'walk',
  TURN: 'turn',
  LOOK: 'look',
  WAVE: 'wave',
  THINK: 'think',
  SIT: 'sit',
  SLEEP: 'sleep',
  INTERACT: 'interact',
};

export const stateToAnimation = {
  [GIDEON_STATES.IDLE]: ANIMATION_NAMES.IDLE,
  [GIDEON_STATES.WALKING]: ANIMATION_NAMES.WALK,
  [GIDEON_STATES.LOOKING]: ANIMATION_NAMES.LOOK,
  [GIDEON_STATES.THINKING]: ANIMATION_NAMES.THINK,
  [GIDEON_STATES.RESTING]: ANIMATION_NAMES.SIT,
  [GIDEON_STATES.SLEEPING]: ANIMATION_NAMES.SLEEP,
  [GIDEON_STATES.GREETING]: ANIMATION_NAMES.WAVE,
  [GIDEON_STATES.INTERACTING]: ANIMATION_NAMES.INTERACT,
};

export const animationConfig = {
  [ANIMATION_NAMES.IDLE]: {
    fps: 1,
    loop: true,
    allowBlink: true,
    blinkIntervalMs: [2800, 6200],
    blinkDurationMs: 150,
  },
  [ANIMATION_NAMES.BLINK]: {
    fps: 1,
    loop: false,
  },
  [ANIMATION_NAMES.WALK]: {
    fps: 5.5,
    loop: true,
    allowBlink: false,
  },
  [ANIMATION_NAMES.TURN]: {
    fps: 4,
    loop: false,
  },
  [ANIMATION_NAMES.LOOK]: {
    fps: 1,
    loop: true,
    allowBlink: true,
    blinkIntervalMs: [2200, 4800],
    blinkDurationMs: 140,
  },
  [ANIMATION_NAMES.WAVE]: {
    fps: 3,
    loop: true,
    allowBlink: false,
  },
  [ANIMATION_NAMES.THINK]: {
    fps: 1,
    loop: true,
    allowBlink: false,
  },
  [ANIMATION_NAMES.SIT]: {
    fps: 1,
    loop: true,
    allowBlink: true,
    blinkIntervalMs: [3200, 7000],
    blinkDurationMs: 160,
  },
  [ANIMATION_NAMES.SLEEP]: {
    fps: 1,
    loop: true,
    allowBlink: false,
  },
  [ANIMATION_NAMES.INTERACT]: {
    fps: 1,
    loop: true,
    allowBlink: true,
    blinkIntervalMs: [2800, 5600],
    blinkDurationMs: 150,
  },
};
