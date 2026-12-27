import { useEffect, useState } from 'react';
import { mobileConfig } from '../config/mobileConfig';

function readViewport() {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 800,
      isMobile: false,
      prefersReducedMotion: false,
    };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  return {
    width,
    height,
    isMobile: width <= mobileConfig.breakpoint,
    prefersReducedMotion,
  };
}

export function useViewport() {
  const [viewport, setViewport] = useState(readViewport);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleUpdate = () => setViewport(readViewport());
    window.addEventListener('resize', handleUpdate, { passive: true });

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.addEventListener) {
      motionQuery.addEventListener('change', handleUpdate);
    }

    return () => {
      window.removeEventListener('resize', handleUpdate);
      if (motionQuery?.removeEventListener) {
        motionQuery.removeEventListener('change', handleUpdate);
      }
    };
  }, []);

  return viewport;
}
