import { clamp, inflateRect, rectFromPoint, rectsOverlap, segmentIntersectsRect } from './geometry';

export function clampToBounds(point, bounds) {
  return {
    x: clamp(point.x, bounds.minX, bounds.maxX),
    y: clamp(point.y, bounds.minY, bounds.maxY),
  };
}

export function collidesWithAny(candidateRect, protectedRects, margin = 0) {
  for (let i = 0; i < protectedRects.length; i++) {
    const target = margin > 0 ? inflateRect(protectedRects[i], margin) : protectedRects[i];
    if (rectsOverlap(candidateRect, target)) {
      return true;
    }
  }
  return false;
}

export function countPathIntersections(from, to, size, protectedRects) {
  const centerFrom = { x: from.x + size.width / 2, y: from.y + size.height / 2 };
  const centerTo = { x: to.x + size.width / 2, y: to.y + size.height / 2 };
  const padX = size.width * 0.3;
  const padY = size.height * 0.3;

  let count = 0;
  for (let i = 0; i < protectedRects.length; i++) {
    const r = protectedRects[i];
    const expanded = {
      left: r.left - padX,
      right: r.right + padX,
      top: r.top - padY,
      bottom: r.bottom + padY,
    };
    if (segmentIntersectsRect(centerFrom, centerTo, expanded)) {
      count += 1;
    }
  }
  return count;
}

export function findSafeCornerPosition(bounds, size, protectedRects, margin = 8) {
  const candidates = [
    { x: bounds.maxX, y: bounds.maxY }, // bottom-right (default)
    { x: bounds.minX, y: bounds.maxY }, // bottom-left
    { x: bounds.maxX, y: bounds.minY }, // top-right
    { x: bounds.minX, y: bounds.minY }, // top-left
  ];

  for (let i = 0; i < candidates.length; i++) {
    const pt = candidates[i];
    const rect = rectFromPoint(pt.x, pt.y, size.width, size.height);
    if (!collidesWithAny(rect, protectedRects, margin)) {
      return pt;
    }
  }

  return candidates[0];
}
