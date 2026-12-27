import { movementConfig } from '../config/movementConfig';
import { mobileConfig } from '../config/mobileConfig';
import { distance, getViewportBounds, rectFromPoint } from '../utils/geometry';
import { collidesWithAny, countPathIntersections, findSafeCornerPosition } from '../utils/collision';
import { randomInRange } from '../utils/timing';

export class DestinationSelector {
  constructor(config = movementConfig) {
    this.config = config;
  }

  getBounds(viewport, size, isMobile) {
    if (isMobile) {
      return getViewportBounds(viewport, size, {
        left: mobileConfig.safeSideOffset,
        right: mobileConfig.safeSideOffset,
        top: this.config.navbarSafeTop,
        bottom: mobileConfig.safeBottomOffset,
      });
    }

    return getViewportBounds(viewport, size, {
      left: this.config.viewportPadding,
      right: this.config.viewportPadding,
      top: this.config.navbarSafeTop,
      bottom: this.config.bottomSafePadding,
    });
  }

  selectInitialPosition(viewport, size, protectedRects, isMobile) {
    const bounds = this.getBounds(viewport, size, isMobile);
    if (isMobile) {
      return { x: bounds.maxX, y: bounds.maxY };
    }
    return findSafeCornerPosition(bounds, size, protectedRects, 8);
  }

  selectDestination({ currentPos, viewport, size, protectedRects, isMobile }) {
    const bounds = this.getBounds(viewport, size, isMobile);

    // Mobile mode: restrict movement to the two safe bottom corners
    if (isMobile) {
      if (!mobileConfig.allowCornerRoam) return null;
      const rightCorner = { x: bounds.maxX, y: bounds.maxY };
      const leftCorner = { x: bounds.minX, y: bounds.maxY };
      const target =
        distance(currentPos, rightCorner) > distance(currentPos, leftCorner)
          ? rightCorner
          : leftCorner;

      if (distance(currentPos, target) < 40) return null;

      const candidateRect = rectFromPoint(target.x, target.y, size.width, size.height);
      if (collidesWithAny(candidateRect, protectedRects, 4)) {
        return null;
      }
      return target;
    }

    // Desktop free roaming: sample candidate points avoiding protected regions
    // and strongly preferring paths that do not cross protected elements.
    const candidates = [];
    const attempts = this.config.destinationSampleAttempts;

    for (let i = 0; i < attempts; i++) {
      // Bias slightly toward perimeter & lower viewport strips where content is sparser,
      // while still allowing full viewport roaming.
      const usePerimeterBias = i % 3 === 0;
      let x;
      let y;

      if (usePerimeterBias) {
        const edge = i % 4;
        if (edge === 0) {
          x = randomInRange(bounds.minX, bounds.maxX);
          y = randomInRange(Math.max(bounds.minY, bounds.maxY - 110), bounds.maxY);
        } else if (edge === 1) {
          x = randomInRange(bounds.minX, Math.min(bounds.maxX, bounds.minX + 110));
          y = randomInRange(bounds.minY, bounds.maxY);
        } else if (edge === 2) {
          x = randomInRange(Math.max(bounds.minX, bounds.maxX - 110), bounds.maxX);
          y = randomInRange(bounds.minY, bounds.maxY);
        } else {
          x = randomInRange(bounds.minX, bounds.maxX);
          y = randomInRange(bounds.minY, bounds.maxY);
        }
      } else {
        x = randomInRange(bounds.minX, bounds.maxX);
        y = randomInRange(bounds.minY, bounds.maxY);
      }

      const pt = { x: Math.round(x), y: Math.round(y) };
      const dist = distance(currentPos, pt);
      if (dist < this.config.minDestinationDistance || dist > this.config.maxDestinationDistance) {
        continue;
      }

      const candidateRect = rectFromPoint(pt.x, pt.y, size.width, size.height);
      if (collidesWithAny(candidateRect, protectedRects, this.config.protectedMargin)) {
        continue;
      }

      const intersections = countPathIntersections(currentPos, pt, size, protectedRects);
      candidates.push({ pt, intersections, dist });
    }

    if (candidates.length === 0) {
      return null;
    }

    // Prefer destinations with zero (or minimum) path crossings over protected elements
    candidates.sort((a, b) => {
      if (a.intersections !== b.intersections) {
        return a.intersections - b.intersections;
      }
      return Math.abs(a.dist - 240) - Math.abs(b.dist - 240);
    });

    const bestTier = candidates.filter((c) => c.intersections === candidates[0].intersections);
    const chosen = bestTier[Math.floor(Math.random() * Math.min(bestTier.length, 4))];
    return chosen.pt;
  }
}
