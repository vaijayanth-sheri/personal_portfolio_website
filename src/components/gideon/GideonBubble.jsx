import React from 'react';
import styles from './GideonBubble.module.css';

const GideonBubble = ({ text, align = 'center', onClick }) => {
  if (!text) return null;

  const alignClass =
    align === 'left'
      ? styles.alignLeft
      : align === 'right'
        ? styles.alignRight
        : styles.alignCenter;

  return (
    <div
      className={`${styles.bubble} ${alignClass}`}
      role="status"
      aria-live="polite"
      onClick={onClick}
    >
      <span className={styles.text}>{text}</span>
    </div>
  );
};

export default React.memo(GideonBubble);
