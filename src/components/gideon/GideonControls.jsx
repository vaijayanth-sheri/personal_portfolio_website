import React from 'react';
import { GIDEON_AVATAR } from '../../gideon/animation/spriteConfig';
import styles from './GideonControls.module.css';

const GideonControls = ({ enabled, onEnable }) => {
  if (enabled) return null;

  return (
    <button
      type="button"
      className={styles.wakeButton}
      onClick={onEnable}
      aria-label="Enable Gideon companion"
      title="Bring Gideon back"
      data-gideon-protected="true"
    >
      <img src={GIDEON_AVATAR} alt="" className={styles.miniAvatar} aria-hidden="true" />
      <span className={styles.label}>Wake Gideon</span>
    </button>
  );
};

export default React.memo(GideonControls);
