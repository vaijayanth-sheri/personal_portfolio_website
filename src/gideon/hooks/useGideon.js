import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BehaviourEngine } from '../engine/BehaviourEngine';
import { InteractionManager } from '../engine/InteractionManager';
import { AnimationController } from '../animation/AnimationController';
import { GIDEON_AVATAR } from '../animation/spriteConfig';
import { GIDEON_STATES } from '../config/behaviourConfig';
import { movementConfig } from '../config/movementConfig';
import { mobileConfig } from '../config/mobileConfig';
import { useViewport } from './useViewport';
import { useGideonContext } from './useGideonContext';

const STORAGE_KEY_ENABLED = 'gideon_enabled';

function readInitialEnabled() {
  if (typeof window === 'undefined') return true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_ENABLED);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

export function useGideon() {
  const navigate = useNavigate();
  const viewport = useViewport();
  const { pathname, activeZone, setActiveZone } = useGideonContext();

  const [enabled, setEnabledState] = useState(readInitialEnabled);
  const [gideonState, setGideonState] = useState(GIDEON_STATES.IDLE);
  const [facing, setFacing] = useState('right');
  const [isTurning, setIsTurning] = useState(false);
  const [spriteSrc, setSpriteSrc] = useState(GIDEON_AVATAR);
  const [bubbleText, setBubbleText] = useState(null);
  const [interaction, setInteraction] = useState(() => ({
    isOpen: false,
    isLoading: false,
    error: null,
    messages: [],
    starters: [],
  }));

  // Direct DOM ref for zero-re-render GPU-accelerated movement transforms
  const characterContainerRef = useRef(null);
  const positionRef = useRef({ x: 0, y: 0 });
  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;
  const activeZoneRef = useRef(activeZone);
  activeZoneRef.current = activeZone;

  const engineRef = useRef(null);
  const animRef = useRef(null);
  const interactionRef = useRef(null);

  const setEnabled = useCallback((nextVal) => {
    setEnabledState((prev) => {
      const resolved = typeof nextVal === 'function' ? nextVal(prev) : Boolean(nextVal);
      try {
        localStorage.setItem(STORAGE_KEY_ENABLED, String(resolved));
      } catch {
        // Ignore storage errors
      }
      return resolved;
    });
  }, []);

  // Initialize InteractionManager once (independent of V1 movement engine)
  useEffect(() => {
    const manager = new InteractionManager({
      onNavigate: (route) => {
        navigate(route);
      },
    });
    interactionRef.current = manager;
    setInteraction(manager.getSnapshot());

    const unsub = manager.subscribe((snap) => {
      setInteraction(snap);
    });

    return () => {
      unsub();
      manager.destroy();
    };
  }, [navigate]);

  // Mount / unmount BehaviourEngine + AnimationController when enabled toggles
  useEffect(() => {
    if (!enabled) {
      interactionRef.current?.close();
      setBubbleText(null);
      return undefined;
    }

    const anim = new AnimationController({
      onFrameChange: (src) => {
        setSpriteSrc(src);
      },
    });
    anim.setReducedMotion(viewportRef.current.prefersReducedMotion);
    animRef.current = anim;

    const applyTransform = (pos) => {
      positionRef.current = pos;
      const el = characterContainerRef.current;
      if (el) {
        el.style.transform = `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`;
      }
    };

    const engine = new BehaviourEngine({
      getViewport: () => ({
        width: viewportRef.current.width,
        height: viewportRef.current.height,
      }),
      getIsMobile: () => viewportRef.current.isMobile,
      getReducedMotion: () => viewportRef.current.prefersReducedMotion,
      onPositionUpdate: (pos) => {
        applyTransform(pos);
      },
      onStateChange: (nextState) => {
        setGideonState(nextState);
        anim.setState(nextState);
      },
      onFacingChange: (nextFacing, turning) => {
        setFacing(nextFacing);
        setIsTurning(Boolean(turning));
      },
      onBubbleChange: (text) => {
        setBubbleText(text);
      },
      onZoneChange: (zone) => {
        setActiveZone(zone);
      },
    });

    engineRef.current = engine;
    engine.start();
    engine.setRoute(pathname);
    applyTransform(engine.getPosition());

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        anim.pause();
      } else {
        anim.resume();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      engine.stop();
      anim.destroy();
      engineRef.current = null;
      animRef.current = null;
    };
  }, [enabled, setActiveZone]);

  // Keep engine synced with route changes
  useEffect(() => {
    if (enabled && engineRef.current) {
      engineRef.current.setRoute(pathname);
    }
  }, [enabled, pathname]);

  // Keep engine & animation synced with viewport / reduced motion changes
  useEffect(() => {
    if (!enabled) return;
    animRef.current?.setReducedMotion(viewport.prefersReducedMotion);
    engineRef.current?.updateViewport();
  }, [enabled, viewport.width, viewport.height, viewport.isMobile, viewport.prefersReducedMotion]);

  const handleCharacterClick = useCallback(() => {
    if (!interactionRef.current || !engineRef.current) return;
    if (interactionRef.current.isOpen) {
      interactionRef.current.close();
      engineRef.current.exitInteraction();
    } else {
      engineRef.current.enterInteraction();
      interactionRef.current.open();
    }
  }, []);

  const handleCloseChat = useCallback(() => {
    interactionRef.current?.close();
    engineRef.current?.exitInteraction();
  }, []);

  const handleSendMessage = useCallback((text) => {
    interactionRef.current?.sendMessage(text, {
      activeZone: activeZoneRef.current,
    });
  }, []);

  const handleClearError = useCallback(() => {
    interactionRef.current?.clearError();
  }, []);

  const handleResetChat = useCallback(() => {
    interactionRef.current?.resetConversation();
  }, []);

  const characterSize = viewport.isMobile
    ? mobileConfig.mobileSize
    : movementConfig.desktopSize;

  return {
    enabled,
    setEnabled,
    viewport,
    activeZone,
    gideonState,
    facing,
    isTurning,
    spriteSrc,
    bubbleText,
    interaction,
    characterSize,
    characterContainerRef,
    positionRef,
    handleCharacterClick,
    handleCloseChat,
    handleSendMessage,
    handleClearError,
    handleResetChat,
  };
}
