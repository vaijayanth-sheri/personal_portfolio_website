import { behaviourConfig } from '../config/behaviourConfig';
import { movementConfig } from '../config/movementConfig';
import { debounce, throttle } from '../utils/timing';

export class EnvironmentObserver {
  constructor({
    onProtectedRegionsChange,
    onPointerMove,
    onMeaningfulScroll,
    onZoneChange,
    onVisibilityChange,
    isMobileProvider,
  }) {
    this.onProtectedRegionsChange = onProtectedRegionsChange;
    this.onPointerMove = onPointerMove;
    this.onMeaningfulScroll = onMeaningfulScroll;
    this.onZoneChange = onZoneChange;
    this.onVisibilityChange = onVisibilityChange;
    this.isMobileProvider = isMobileProvider || (() => false);

    this.protectedRects = [];
    this.activeZone = 'home';
    this.lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    this.zoneObserver = null;
    this.mutationObserver = null;
    this.isStarted = false;

    this._debouncedRefresh = debounce(() => this.refreshProtectedRegions(), 180);
    this._throttledPointer = throttle((e) => {
      if (this.isMobileProvider()) return;
      this.onPointerMove?.({ x: e.clientX, y: e.clientY });
    }, behaviourConfig.awareness.cursorThrottleMs);

    this._debouncedScrollDone = debounce(() => {
      this.refreshProtectedRegions();
    }, behaviourConfig.awareness.scrollDebounceMs);

    this._handleScroll = this._handleScroll.bind(this);
    this._handleResize = this._handleResize.bind(this);
    this._handleVisibility = this._handleVisibility.bind(this);
  }

  start() {
    if (this.isStarted || typeof window === 'undefined') return;
    this.isStarted = true;

    window.addEventListener('pointermove', this._throttledPointer, { passive: true });
    window.addEventListener('scroll', this._handleScroll, { passive: true });
    window.addEventListener('resize', this._handleResize, { passive: true });
    document.addEventListener('visibilitychange', this._handleVisibility);

    this._setupZoneObserver();
    this._setupMutationObserver();
    this.refreshProtectedRegions();
  }

  stop() {
    if (!this.isStarted || typeof window === 'undefined') return;
    this.isStarted = false;

    window.removeEventListener('pointermove', this._throttledPointer);
    window.removeEventListener('scroll', this._handleScroll);
    window.removeEventListener('resize', this._handleResize);
    document.removeEventListener('visibilitychange', this._handleVisibility);

    this._throttledPointer.cancel();
    this._debouncedRefresh.cancel();
    this._debouncedScrollDone.cancel();

    this.zoneObserver?.disconnect();
    this.zoneObserver = null;

    this.mutationObserver?.disconnect();
    this.mutationObserver = null;
  }

  getProtectedRects() {
    return this.protectedRects;
  }

  getActiveZone() {
    return this.activeZone;
  }

  setRouteFallbackZone(pathname) {
    const clean = (pathname || '/').replace(/^\/+/, '').split('/')[0] || 'home';
    const map = {
      '': 'home',
      home: 'home',
      projects: 'projects',
      capabilities: 'capabilities',
      lab: 'lab',
      about: 'about',
      contact: 'contact',
    };
    const nextZone = map[clean] || 'home';
    this._updateZone(nextZone);
    // Re-bind zone observer to new route's DOM nodes and refresh cached rects
    requestAnimationFrame(() => {
      this._setupZoneObserver();
      this.refreshProtectedRegions();
    });
  }

  refreshProtectedRegions() {
    if (typeof document === 'undefined') return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const selector = movementConfig.protectedSelectors.join(', ');
    const nodes = document.querySelectorAll(selector);
    const rects = [];

    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      // Never treat Gideon's own character overlay as an obstacle to himself
      if (el.closest('[data-gideon-self="true"]')) continue;

      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      // Ignore offscreen elements
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      // Ignore full-page wrappers so Gideon isn't boxed out of the whole screen
      if (r.width > vw * 0.92 && r.height > vh * 0.85) continue;

      rects.push({
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      });
    }

    this.protectedRects = rects;
    this.onProtectedRegionsChange?.(rects);
  }

  _handleScroll() {
    const currentY = window.scrollY;
    const delta = Math.abs(currentY - this.lastScrollY);

    if (delta >= behaviourConfig.awareness.scrollMeaningfulDelta) {
      this.lastScrollY = currentY;
      this.onMeaningfulScroll?.({ scrollY: currentY, delta });
    }

    this._debouncedScrollDone();
  }

  _handleResize() {
    this._debouncedRefresh();
  }

  _handleVisibility() {
    this.onVisibilityChange?.(document.visibilityState === 'visible');
  }

  _updateZone(zone) {
    if (!zone || zone === this.activeZone) return;
    this.activeZone = zone;
    this.onZoneChange?.(zone);
  }

  _setupZoneObserver() {
    if (typeof IntersectionObserver === 'undefined' || typeof document === 'undefined') return;
    this.zoneObserver?.disconnect();

    const zoneNodes = document.querySelectorAll('[data-gideon-zone]');
    if (!zoneNodes.length) return;

    this.zoneObserver = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            if (!best || entry.intersectionRatio > best.intersectionRatio) {
              best = entry;
            }
          }
        }
        if (best) {
          const zone = best.target.getAttribute('data-gideon-zone');
          if (zone) this._updateZone(zone);
        }
      },
      { threshold: [0.2, 0.5, 0.75] }
    );

    zoneNodes.forEach((node) => this.zoneObserver.observe(node));
  }

  _setupMutationObserver() {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    this.mutationObserver?.disconnect();

    const root = document.getElementById('root');
    if (!root) return;

    this.mutationObserver = new MutationObserver((mutations) => {
      // Ignore mutations solely inside Gideon's own character sprite
      const hasExternalChange = mutations.some(
        (m) => !(m.target instanceof Element && m.target.closest('[data-gideon-self="true"]'))
      );
      if (hasExternalChange) {
        this._debouncedRefresh();
      }
    });

    this.mutationObserver.observe(root, {
      childList: true,
      subtree: true,
    });
  }
}
