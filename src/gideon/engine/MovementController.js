import { movementConfig } from '../config/movementConfig';
import { distance } from '../utils/geometry';
import { clampToBounds } from '../utils/collision';

export class MovementController {
  constructor({
    initialPosition = { x: 0, y: 0 },
    speed = movementConfig.defaultSpeed,
    onPositionUpdate,
    onDirectionChange,
    onArrive,
  }) {
    this.position = { ...initialPosition };
    this.target = null;
    this.speed = speed;
    this.facing = 'right';
    this.isMoving = false;
    this.isPaused = false;
    this.rafId = null;
    this.lastFrameTime = 0;

    this.onPositionUpdate = onPositionUpdate;
    this.onDirectionChange = onDirectionChange;
    this.onArrive = onArrive;

    this._tick = this._tick.bind(this);
  }

  getPosition() {
    return { ...this.position };
  }

  getFacing() {
    return this.facing;
  }

  setSpeed(speed) {
    this.speed = speed;
  }

  setFacing(nextFacing) {
    if (nextFacing !== 'left' && nextFacing !== 'right') return;
    if (this.facing !== nextFacing) {
      this.facing = nextFacing;
      this.onDirectionChange?.(nextFacing);
    }
  }

  setPositionImmediate(pos, bounds = null) {
    const next = bounds ? clampToBounds(pos, bounds) : { ...pos };
    this.position = next;
    this.onPositionUpdate?.(this.position, this.facing);
  }

  clampWithin(bounds) {
    const clamped = clampToBounds(this.position, bounds);
    if (clamped.x !== this.position.x || clamped.y !== this.position.y) {
      this.position = clamped;
      this.onPositionUpdate?.(this.position, this.facing);
    }
    if (this.target) {
      this.target = clampToBounds(this.target, bounds);
    }
  }

  moveTo(destination) {
    if (!destination) return false;
    this.target = { x: destination.x, y: destination.y };

    const dx = this.target.x - this.position.x;
    if (Math.abs(dx) > 4) {
      this.setFacing(dx < 0 ? 'left' : 'right');
    }

    this.isMoving = true;
    this.isPaused = false;
    this._startLoop();
    return true;
  }

  pause() {
    this.isPaused = true;
    this._stopLoop();
  }

  resume() {
    if (this.isMoving && this.target && this.isPaused) {
      this.isPaused = false;
      this._startLoop();
    }
  }

  stop() {
    this.isMoving = false;
    this.isPaused = false;
    this.target = null;
    this._stopLoop();
  }

  destroy() {
    this.stop();
  }

  _startLoop() {
    if (this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tick(now) {
    if (!this.isMoving || this.isPaused || !this.target) {
      this.rafId = null;
      return;
    }

    // Clamp dt so tab switching or frame drops never cause teleportation
    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    const remaining = distance(this.position, this.target);
    const step = this.speed * dt;

    if (remaining <= Math.max(movementConfig.arrivalThreshold, step)) {
      this.position = { ...this.target };
      this.onPositionUpdate?.(this.position, this.facing);
      this.isMoving = false;
      this.target = null;
      this.rafId = null;
      this.onArrive?.(this.position);
      return;
    }

    const ratio = step / remaining;
    const dx = (this.target.x - this.position.x) * ratio;
    const dy = (this.target.y - this.position.y) * ratio;

    this.position = {
      x: this.position.x + dx,
      y: this.position.y + dy,
    };

    if (Math.abs(dx) > 0.2) {
      this.setFacing(dx < 0 ? 'left' : 'right');
    }

    this.onPositionUpdate?.(this.position, this.facing);
    this.rafId = requestAnimationFrame(this._tick);
  }
}
