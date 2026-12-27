import idleBase from '../../assets/gideon/idle/idle-base.png';
import idleBlink from '../../assets/gideon/idle/idle-blink.png';
import walk1 from '../../assets/gideon/walk/walk-1.png';
import walk2 from '../../assets/gideon/walk/walk-2.png';
import wavePose from '../../assets/gideon/expressions/wave.png';
import thinkPose from '../../assets/gideon/expressions/think.png';
import sitPose from '../../assets/gideon/rest/sit.png';
import sleepPose from '../../assets/gideon/rest/sleep.png';
import { ANIMATION_NAMES } from './animationConfig';

export const GIDEON_AVATAR = idleBase;

export const spriteFrames = {
  [ANIMATION_NAMES.IDLE]: [idleBase],
  [ANIMATION_NAMES.BLINK]: [idleBlink],
  // 4-step walk cycle: stride 1 -> neutral pass -> stride 2 -> neutral pass
  [ANIMATION_NAMES.WALK]: [walk1, idleBase, walk2, idleBase],
  [ANIMATION_NAMES.TURN]: [idleBase],
  [ANIMATION_NAMES.LOOK]: [idleBase],
  [ANIMATION_NAMES.WAVE]: [wavePose, idleBase],
  [ANIMATION_NAMES.THINK]: [thinkPose],
  [ANIMATION_NAMES.SIT]: [sitPose],
  [ANIMATION_NAMES.SLEEP]: [sleepPose],
  [ANIMATION_NAMES.INTERACT]: [idleBase],
};

let preloaded = false;

export function preloadEssentialSprites() {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  const essential = [idleBase, idleBlink, walk1, walk2, wavePose];
  essential.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

export function getFramesForAnimation(animationName) {
  return spriteFrames[animationName] || spriteFrames[ANIMATION_NAMES.IDLE];
}
