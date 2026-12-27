import { animationConfig, ANIMATION_NAMES, stateToAnimation } from './animationConfig';
import { getFramesForAnimation, preloadEssentialSprites } from './spriteConfig';
import { randomInRange } from '../utils/timing';

export class AnimationController {
  constructor({ onFrameChange }) {
    this.onFrameChange = onFrameChange;
    this.currentAnimation = ANIMATION_NAMES.IDLE;
    this.frameIndex = 0;
    this.frameTimer = null;
    this.blinkTimer = null;
    this.blinkRestoreTimer = null;
    this.isBlinking = false;
    this.isPaused = false;
    this.reducedMotion = false;

    preloadEssentialSprites();
  }

  setReducedMotion(enabled) {
    this.reducedMotion = enabled;
    if (enabled) {
      this._stopFrameLoop();
      this.frameIndex = 0;
      this._emitCurrentFrame();
    } else {
      this._startCurrentAnimation();
    }
  }

  setState(gideonState) {
    const nextAnim = stateToAnimation[gideonState] || ANIMATION_NAMES.IDLE;
    this.play(nextAnim);
  }

  play(animationName) {
    if (this.currentAnimation === animationName && this.frameTimer !== null) {
      return;
    }
    this.currentAnimation = animationName;
    this.frameIndex = 0;
    this.isBlinking = false;
    this._stopTimers();
    this._startCurrentAnimation();
  }

  pause() {
    this.isPaused = true;
    this._stopTimers();
  }

  resume() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this._startCurrentAnimation();
  }

  destroy() {
    this._stopTimers();
  }

  _startCurrentAnimation() {
    this._emitCurrentFrame();
    if (this.isPaused) return;

    const frames = getFramesForAnimation(this.currentAnimation);
    const cfg = animationConfig[this.currentAnimation] || { fps: 1, loop: true };

    if (!this.reducedMotion && frames.length > 1) {
      const intervalMs = Math.max(80, Math.round(1000 / (cfg.fps || 4)));
      this.frameTimer = setInterval(() => {
        if (this.isPaused) return;
        const nextIndex = this.frameIndex + 1;
        if (nextIndex >= frames.length) {
          if (cfg.loop) {
            this.frameIndex = 0;
          } else {
            this._stopFrameLoop();
            return;
          }
        } else {
          this.frameIndex = nextIndex;
        }
        this._emitCurrentFrame();
      }, intervalMs);
    }

    if (cfg.allowBlink && !this.reducedMotion) {
      this._scheduleBlink(cfg);
    }
  }

  _scheduleBlink(cfg) {
    if (this.blinkTimer) clearTimeout(this.blinkTimer);
    const [minMs, maxMs] = cfg.blinkIntervalMs || [3000, 6000];
    const delay = randomInRange(minMs, maxMs);

    this.blinkTimer = setTimeout(() => {
      if (this.isPaused || this.reducedMotion) return;
      const activeCfg = animationConfig[this.currentAnimation];
      if (!activeCfg?.allowBlink) return;

      const blinkFrames = getFramesForAnimation(ANIMATION_NAMES.BLINK);
      if (blinkFrames.length > 0) {
        this.isBlinking = true;
        this.onFrameChange?.(blinkFrames[0], this.currentAnimation, true);
        this.blinkRestoreTimer = setTimeout(() => {
          this.isBlinking = false;
          this._emitCurrentFrame();
          this._scheduleBlink(activeCfg);
        }, activeCfg.blinkDurationMs || 150);
      }
    }, delay);
  }

  _emitCurrentFrame() {
    if (this.isBlinking) return;
    const frames = getFramesForAnimation(this.currentAnimation);
    const src = frames[this.frameIndex] || frames[0];
    if (src) {
      this.onFrameChange?.(src, this.currentAnimation, false);
    }
  }

  _stopFrameLoop() {
    if (this.frameTimer) {
      clearInterval(this.frameTimer);
      this.frameTimer = null;
    }
  }

  _stopTimers() {
    this._stopFrameLoop();
    if (this.blinkTimer) {
      clearTimeout(this.blinkTimer);
      this.blinkTimer = null;
    }
    if (this.blinkRestoreTimer) {
      clearTimeout(this.blinkRestoreTimer);
      this.blinkRestoreTimer = null;
    }
    this.isBlinking = false;
  }
}
