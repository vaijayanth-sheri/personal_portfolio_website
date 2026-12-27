import React from 'react';
import { GIDEON_STATES } from '../../gideon/config/behaviourConfig';
import styles from './GideonCharacter.module.css';

const GideonCharacter = ({
  spriteSrc,
  state,
  facing,
  isTurning,
  size,
  reducedMotion,
  isChatOpen,
  onClick,
}) => {
  const stateClass = styles[`state_${state}`] || '';
  const facingClass = facing === 'left' ? styles.facingLeft : styles.facingRight;
  const turnClass = isTurning ? styles.turning : '';
  const motionClass = reducedMotion ? styles.reducedMotion : '';

  return (
    <button
      type="button"
      className={`${styles.characterButton} ${stateClass} ${turnClass} ${motionClass}`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
      onClick={onClick}
      aria-label={isChatOpen ? 'Close Gideon interaction panel' : 'Interact with Gideon'}
      aria-expanded={isChatOpen}
      title="Click to chat with Gideon"
    >
      <img
        src={spriteSrc}
        alt="Gideon portfolio companion"
        className={`${styles.sprite} ${facingClass}`}
        draggable={false}
      />
      {state === GIDEON_STATES.SLEEPING && !reducedMotion && (
        <span className={styles.zzz} aria-hidden="true">
          z<span>z</span>
        </span>
      )}
    </button>
  );
};

export default React.memo(GideonCharacter);
