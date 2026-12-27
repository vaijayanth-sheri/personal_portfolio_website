import { behaviourConfig, GIDEON_STATES } from '../config/behaviourConfig';
import { movementConfig } from '../config/movementConfig';
import { mobileConfig } from '../config/mobileConfig';
import { StateMachine } from './StateMachine';
import { DestinationSelector } from './DestinationSelector';
import { MovementController } from './MovementController';
import { EnvironmentObserver } from './EnvironmentObserver';
import { distance } from '../utils/geometry';
import { pickWeighted, randomInRange } from '../utils/timing';

export class BehaviourEngine {
  constructor({
    onPositionUpdate,
    onStateChange,
    onFacingChange,
    onBubbleChange,
    onZoneChange,
    getViewport,
    getIsMobile,
    getReducedMotion,
  }) {
    this.onPositionUpdate = onPositionUpdate;
    this.onStateChange = onStateChange;
    this.onFacingChange = onFacingChange;
    this.onBubbleChange = onBubbleChange;
    this.onZoneChange = onZoneChange;
    this.getViewport = getViewport;
    this.getIsMobile = getIsMobile;
    this.getReducedMotion = getReducedMotion;

    this.stateMachine = new StateMachine(GIDEON_STATES.IDLE);
    this.destinationSelector = new DestinationSelector(movementConfig);

    this.actionTimer = null;
    this.maxActionTimer = null;
    this.bubbleTimer = null;
    this.scrollPauseTimer = null;
    this.turnTimer = null;

    this.isRunning = false;
    this.isTabVisible = true;
    this.isPointerNear = false;
    this.isTurning = false;
    this.lastWalkFinishedAt = 0;
    this.lastContextualBubbleAt = 0;
    this.pausedByScroll = false;

    const viewport = this.getViewport();
    const isMobile = this.getIsMobile();
    const size = this.getCharacterSize();
    const initialPos = this.destinationSelector.selectInitialPosition(viewport, size, [], isMobile);

    this.movement = new MovementController({
      initialPosition: initialPos,
      speed: isMobile ? mobileConfig.mobileSpeed : movementConfig.defaultSpeed,
      onPositionUpdate: (pos, facing) => {
        this.onPositionUpdate?.(pos, facing);
      },
      onDirectionChange: (facing) => {
        this.isTurning = true;
        if (this.turnTimer) clearTimeout(this.turnTimer);
        this.onFacingChange?.(facing, true);
        this.turnTimer = setTimeout(() => {
          this.isTurning = false;
          this.onFacingChange?.(facing, false);
        }, behaviourConfig.timing.turnDuration);
      },
      onArrive: () => {
        this.lastWalkFinishedAt = performance.now();
        this._clearMaxActionTimer();
        if (this.stateMachine.getState() === GIDEON_STATES.WALKING) {
          const next = Math.random() < 0.35 ? GIDEON_STATES.LOOKING : GIDEON_STATES.IDLE;
          this.stateMachine.transition(next, { reason: 'arrived' });
        }
      },
    });

    this.environment = new EnvironmentObserver({
      isMobileProvider: this.getIsMobile,
      onProtectedRegionsChange: () => {
        this._clampToCurrentViewport();
      },
      onPointerMove: (pointer) => this._handlePointerMove(pointer),
      onMeaningfulScroll: () => this._handleMeaningfulScroll(),
      onZoneChange: (zone) => this._handleZoneChange(zone),
      onVisibilityChange: (visible) => this._handleVisibilityChange(visible),
    });

    this._unsubscribeState = this.stateMachine.subscribe((event) => {
      this._onStateEntered(event);
    });
  }

  getCharacterSize() {
    return this.getIsMobile() ? mobileConfig.mobileSize : movementConfig.desktopSize;
  }

  getPosition() {
    return this.movement.getPosition();
  }

  getFacing() {
    return this.movement.getFacing();
  }

  getState() {
    return this.stateMachine.getState();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.environment.start();

    const viewport = this.getViewport();
    const isMobile = this.getIsMobile();
    const size = this.getCharacterSize();
    const initialPos = this.destinationSelector.selectInitialPosition(
      viewport,
      size,
      this.environment.getProtectedRects(),
      isMobile
    );
    this.movement.setSpeed(isMobile ? mobileConfig.mobileSpeed : movementConfig.defaultSpeed);
    this.movement.setPositionImmediate(initialPos);
    this.onStateChange?.(this.stateMachine.getState());

    // Gentle initial greeting wave after mount
    if (!this.getReducedMotion()) {
      this.actionTimer = setTimeout(() => {
        if (!this.isRunning || !this.isTabVisible) return;
        if (this.stateMachine.getState() === GIDEON_STATES.IDLE) {
          this.stateMachine.transition(GIDEON_STATES.GREETING, { reason: 'welcome' });
          this._showBubble("Hey! I'm Gideon 👋", 2600);
        }
      }, 1400);
    } else {
      this._scheduleNextFromIdle();
    }
  }

  stop() {
    this.isRunning = false;
    this._clearAllTimers();
    this.movement.destroy();
    this.environment.stop();
    this._unsubscribeState?.();
  }

  updateViewport() {
    const isMobile = this.getIsMobile();
    this.movement.setSpeed(isMobile ? mobileConfig.mobileSpeed : movementConfig.defaultSpeed);
    this._clampToCurrentViewport();
    this.environment.refreshProtectedRegions();
  }

  setRoute(pathname) {
    this.environment.setRouteFallbackZone(pathname);
  }

  enterInteraction() {
    this._clearActionTimers();
    this.movement.pause();
    this._hideBubble();

    // Face toward the center of the viewport where the chat panel opens
    const viewport = this.getViewport();
    const pos = this.movement.getPosition();
    const size = this.getCharacterSize();
    const centerX = pos.x + size.width / 2;
    this.movement.setFacing(centerX > viewport.width / 2 ? 'left' : 'right');

    if (this.stateMachine.getState() !== GIDEON_STATES.INTERACTING) {
      this.stateMachine.transition(GIDEON_STATES.INTERACTING, { reason: 'visitor_click' });
    }
  }

  exitInteraction() {
    if (this.stateMachine.getState() !== GIDEON_STATES.INTERACTING) return;
    const prev = this.stateMachine.getPreviousAutonomousState();
    this.stateMachine.resumePreviousAutonomous({ reason: 'interaction_closed' });

    if (prev === GIDEON_STATES.WALKING && this.movement.target && !this.getReducedMotion()) {
      this.movement.resume();
    } else if (this.stateMachine.getState() === GIDEON_STATES.WALKING) {
      // No active walk target remaining — return cleanly to IDLE
      this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'resume_fallback' });
    }
  }

  _clampToCurrentViewport() {
    const bounds = this.destinationSelector.getBounds(
      this.getViewport(),
      this.getCharacterSize(),
      this.getIsMobile()
    );
    this.movement.clampWithin(bounds);
  }

  _onStateEntered(event) {
    this.onStateChange?.(event.to, event);
    this._clearActionTimers();

    if (!this.isRunning || !this.isTabVisible) return;

    switch (event.to) {
      case GIDEON_STATES.IDLE:
        this.movement.stop();
        this._scheduleNextFromIdle();
        break;

      case GIDEON_STATES.WALKING:
        this._startWalkSafetyTimer();
        break;

      case GIDEON_STATES.LOOKING: {
        this.movement.stop();
        const dur = randomInRange(
          behaviourConfig.timing.minLookDuration,
          behaviourConfig.timing.maxLookDuration
        );
        this.actionTimer = setTimeout(() => {
          if (!this.isRunning || !this.isTabVisible) return;
          if (this.stateMachine.getState() !== GIDEON_STATES.LOOKING) return;

          if (Math.random() < behaviourConfig.timing.thinkChanceWhenLooking) {
            this.stateMachine.transition(GIDEON_STATES.THINKING, { reason: 'curious' });
          } else if (!this.getReducedMotion() && Math.random() < 0.35) {
            this._attemptAutonomousWalk();
          } else {
            this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'look_done' });
          }
        }, dur);
        break;
      }

      case GIDEON_STATES.THINKING: {
        this.movement.stop();
        const dur = randomInRange(
          behaviourConfig.timing.minThinkDuration,
          behaviourConfig.timing.maxThinkDuration
        );
        this.actionTimer = setTimeout(() => {
          if (!this.isRunning || !this.isTabVisible) return;
          if (this.stateMachine.getState() === GIDEON_STATES.THINKING) {
            this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'think_done' });
          }
        }, dur);
        break;
      }

      case GIDEON_STATES.RESTING: {
        this.movement.stop();
        const dur = randomInRange(
          behaviourConfig.timing.minRestDuration,
          behaviourConfig.timing.maxRestDuration
        );
        this.actionTimer = setTimeout(() => {
          if (!this.isRunning || !this.isTabVisible) return;
          if (this.stateMachine.getState() !== GIDEON_STATES.RESTING) return;

          if (Math.random() < behaviourConfig.timing.sleepChanceAfterRest) {
            this.stateMachine.transition(GIDEON_STATES.SLEEPING, { reason: 'drowsy' });
          } else {
            this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'rest_done' });
          }
        }, dur);
        break;
      }

      case GIDEON_STATES.SLEEPING: {
        this.movement.stop();
        const dur = randomInRange(
          behaviourConfig.timing.minSleepDuration,
          behaviourConfig.timing.maxSleepDuration
        );
        this.actionTimer = setTimeout(() => {
          if (!this.isRunning || !this.isTabVisible) return;
          if (this.stateMachine.getState() === GIDEON_STATES.SLEEPING) {
            this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'woke_up' });
          }
        }, dur);
        break;
      }

      case GIDEON_STATES.GREETING: {
        this.movement.stop();
        this.actionTimer = setTimeout(() => {
          if (!this.isRunning || !this.isTabVisible) return;
          if (this.stateMachine.getState() === GIDEON_STATES.GREETING) {
            this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'greeting_done' });
          }
        }, behaviourConfig.timing.greetingDuration);
        break;
      }

      case GIDEON_STATES.INTERACTING:
        this.movement.pause();
        break;

      default:
        break;
    }
  }

  _scheduleNextFromIdle() {
    this._clearActionTimers();
    const isMobile = this.getIsMobile();

    const minDur = isMobile
      ? mobileConfig.minCornerInterval
      : behaviourConfig.timing.minIdleDuration;
    const maxDur = isMobile
      ? mobileConfig.maxCornerInterval
      : behaviourConfig.timing.maxIdleDuration;

    const delay = randomInRange(minDur, maxDur);
    this.actionTimer = setTimeout(() => {
      if (!this.isRunning || !this.isTabVisible) return;
      if (this.stateMachine.getState() !== GIDEON_STATES.IDLE) return;
      this._chooseAutonomousAction();
    }, delay);
  }

  _chooseAutonomousAction() {
    // Respect prefers-reduced-motion: disable autonomous roaming
    if (this.getReducedMotion()) {
      const reducedChoice = pickWeighted({
        stayIdle: 65,
        lookAround: 20,
        rest: 15,
      });
      if (reducedChoice === 'lookAround') {
        this.stateMachine.transition(GIDEON_STATES.LOOKING, { reason: 'reduced_motion' });
      } else if (reducedChoice === 'rest') {
        this.stateMachine.transition(GIDEON_STATES.RESTING, { reason: 'reduced_motion' });
      } else {
        this._scheduleNextFromIdle();
      }
      return;
    }

    const choice = pickWeighted(behaviourConfig.weights);

    if (choice === 'explore') {
      const now = performance.now();
      const walkCooldown = this.getIsMobile()
        ? mobileConfig.minCornerInterval
        : behaviourConfig.timing.minWalkInterval;

      if (now - this.lastWalkFinishedAt >= walkCooldown) {
        const started = this._attemptAutonomousWalk();
        if (started) return;
      }
      // If cooldown not elapsed or no valid destination exists, stay idle or look
      this._scheduleNextFromIdle();
      return;
    }

    if (choice === 'lookAround') {
      // Optionally flip direction to glance around
      if (Math.random() < 0.5) {
        this.movement.setFacing(this.movement.getFacing() === 'left' ? 'right' : 'left');
      }
      this.stateMachine.transition(GIDEON_STATES.LOOKING, { reason: 'scheduled' });
      return;
    }

    if (choice === 'rest') {
      this.stateMachine.transition(GIDEON_STATES.RESTING, { reason: 'scheduled' });
      return;
    }

    // stayIdle
    this._scheduleNextFromIdle();
  }

  _attemptAutonomousWalk() {
    const dest = this.destinationSelector.selectDestination({
      currentPos: this.movement.getPosition(),
      viewport: this.getViewport(),
      size: this.getCharacterSize(),
      protectedRects: this.environment.getProtectedRects(),
      isMobile: this.getIsMobile(),
    });

    if (!dest) {
      return false;
    }

    const transitioned = this.stateMachine.transition(GIDEON_STATES.WALKING, { destination: dest });
    if (!transitioned) return false;

    this.movement.moveTo(dest);
    return true;
  }

  _startWalkSafetyTimer() {
    this._clearMaxActionTimer();
    this.maxActionTimer = setTimeout(() => {
      if (this.stateMachine.getState() === GIDEON_STATES.WALKING) {
        this.movement.stop();
        this.lastWalkFinishedAt = performance.now();
        this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'max_duration' });
      }
    }, behaviourConfig.timing.maxAutonomousActionDuration);
  }

  _handlePointerMove(pointer) {
    if (!this.isRunning || !this.isTabVisible || this.getIsMobile()) return;
    const state = this.stateMachine.getState();
    if (state === GIDEON_STATES.INTERACTING) return;

    const pos = this.movement.getPosition();
    const size = this.getCharacterSize();
    const center = { x: pos.x + size.width / 2, y: pos.y + size.height / 2 };
    const dist = distance(center, pointer);

    if (dist <= behaviourConfig.awareness.cursorApproachRadius) {
      // Look toward pointer
      const dx = pointer.x - center.x;
      if (Math.abs(dx) > 12) {
        this.movement.setFacing(dx < 0 ? 'left' : 'right');
      }

      if (!this.isPointerNear) {
        this.isPointerNear = true;
        if (state === GIDEON_STATES.WALKING) {
          this.movement.pause();
        } else if (state === GIDEON_STATES.SLEEPING) {
          this.stateMachine.transition(GIDEON_STATES.IDLE, { reason: 'pointer_wake' });
        }
      }
    } else if (this.isPointerNear && dist >= behaviourConfig.awareness.cursorLeaveRadius) {
      this.isPointerNear = false;
      if (state === GIDEON_STATES.WALKING && !this.pausedByScroll) {
        this.movement.resume();
      }
    }
  }

  _handleMeaningfulScroll() {
    if (!this.isRunning || !this.isTabVisible) return;
    const state = this.stateMachine.getState();
    if (state === GIDEON_STATES.INTERACTING) return;

    if (state === GIDEON_STATES.WALKING) {
      this.pausedByScroll = true;
      this.movement.pause();
      if (this.scrollPauseTimer) clearTimeout(this.scrollPauseTimer);
      this.scrollPauseTimer = setTimeout(() => {
        this.pausedByScroll = false;
        if (
          this.isRunning &&
          this.isTabVisible &&
          !this.isPointerNear &&
          this.stateMachine.getState() === GIDEON_STATES.WALKING
        ) {
          this.movement.resume();
        }
      }, behaviourConfig.timing.scrollPauseDuration);
    }
  }

  _handleZoneChange(zone) {
    this.onZoneChange?.(zone);

    if (
      !behaviourConfig.awareness.enableContextualBubbles ||
      !this.isRunning ||
      !this.isTabVisible ||
      this.getIsMobile()
    ) {
      return;
    }

    const state = this.stateMachine.getState();
    if (state === GIDEON_STATES.INTERACTING || state === GIDEON_STATES.SLEEPING) return;

    const now = performance.now();
    if (now - this.lastContextualBubbleAt < behaviourConfig.awareness.contextualBubbleCooldownMs) {
      return;
    }

    const hints = behaviourConfig.contextualHints[zone];
    if (!hints || !hints.length) return;

    this.lastContextualBubbleAt = now;
    const text = hints[Math.floor(Math.random() * hints.length)];
    this._showBubble(text, behaviourConfig.awareness.contextualBubbleDurationMs);
  }

  _handleVisibilityChange(visible) {
    this.isTabVisible = visible;
    if (!visible) {
      this.movement.pause();
      this._clearActionTimers();
    } else if (this.isRunning) {
      const state = this.stateMachine.getState();
      if (state === GIDEON_STATES.WALKING && !this.isPointerNear && !this.pausedByScroll) {
        this.movement.resume();
        this._startWalkSafetyTimer();
      } else if (state !== GIDEON_STATES.INTERACTING) {
        this._onStateEntered({ to: state });
      }
    }
  }

  _showBubble(text, durationMs) {
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    this.onBubbleChange?.(text);
    this.bubbleTimer = setTimeout(() => {
      this.onBubbleChange?.(null);
    }, durationMs);
  }

  _hideBubble() {
    if (this.bubbleTimer) {
      clearTimeout(this.bubbleTimer);
      this.bubbleTimer = null;
    }
    this.onBubbleChange?.(null);
  }

  _clearMaxActionTimer() {
    if (this.maxActionTimer) {
      clearTimeout(this.maxActionTimer);
      this.maxActionTimer = null;
    }
  }

  _clearActionTimers() {
    if (this.actionTimer) {
      clearTimeout(this.actionTimer);
      this.actionTimer = null;
    }
    this._clearMaxActionTimer();
  }

  _clearAllTimers() {
    this._clearActionTimers();
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    if (this.scrollPauseTimer) clearTimeout(this.scrollPauseTimer);
    if (this.turnTimer) clearTimeout(this.turnTimer);
    this.bubbleTimer = null;
    this.scrollPauseTimer = null;
    this.turnTimer = null;
  }
}
