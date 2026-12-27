export function randomInRange(min, max) {
  return min + Math.random() * (max - min);
}

export function pickWeighted(weightMap) {
  const entries = Object.entries(weightMap).filter(([, w]) => w > 0);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  if (total <= 0) return entries[0]?.[0] ?? null;

  let threshold = Math.random() * total;
  for (let i = 0; i < entries.length; i++) {
    threshold -= entries[i][1];
    if (threshold <= 0) {
      return entries[i][0];
    }
  }
  return entries[entries.length - 1][0];
}

export function throttle(fn, waitMs) {
  let lastCall = 0;
  let timer = null;

  const throttled = (...args) => {
    const now = performance.now();
    const remaining = waitMs - (now - lastCall);
    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      lastCall = now;
      fn(...args);
    } else if (!timer) {
      timer = setTimeout(() => {
        lastCall = performance.now();
        timer = null;
        fn(...args);
      }, remaining);
    }
  };

  throttled.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return throttled;
}

export function debounce(fn, waitMs) {
  let timer = null;

  const debounced = (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  };

  debounced.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return debounced;
}
