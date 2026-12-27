import React, { useEffect, useRef } from 'react';
import { FaTimes, FaRedo, FaEyeSlash, FaArrowRight, FaLock } from 'react-icons/fa';
import { GIDEON_AVATAR } from '../../gideon/animation/spriteConfig';
import { GIDEON_INTRO } from '../../gideon/engine/InteractionManager';
import styles from './GideonChatPanel.module.css';

const GideonChatPanel = ({
  isOpen,
  messages,
  topics,
  activeZone,
  isMobile,
  anchorSide = 'right',
  onSelectTopic,
  onNavigate,
  onReset,
  onClose,
  onDisableGideon,
}) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sideClass = isMobile
    ? styles.panelMobile
    : anchorSide === 'left'
      ? styles.panelRight
      : styles.panelLeft;

  return (
    <section
      className={`${styles.panel} ${sideClass}`}
      role="dialog"
      aria-label="Gideon Portfolio Guide"
      aria-modal="false"
      data-gideon-protected="true"
    >
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.avatarWrap}>
            <img src={GIDEON_AVATAR} alt="Gideon avatar" className={styles.avatar} />
            <span className={styles.statusDot} aria-hidden="true" />
          </div>
          <div className={styles.titleBlock}>
            <h3 className={styles.name}>Gideon</h3>
            <span className={styles.subtitle}>
              Portfolio Guide · {activeZone}
            </span>
          </div>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onReset}
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <FaRedo />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onDisableGideon}
            title="Hide Gideon"
            aria-label="Hide Gideon"
          >
            <FaEyeSlash />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            title="Close panel"
            aria-label="Close Gideon panel"
          >
            <FaTimes />
          </button>
        </div>
      </div>

      {/* Intro description */}
      <p className={styles.intro}>{GIDEON_INTRO}</p>

      {/* Conversation feed */}
      <div className={styles.messages} role="log" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={msg.sender === 'visitor' ? styles.msgVisitor : styles.msgGideon}
          >
            <div className={styles.msgBubble}>
              {msg.text.split('\n').map((line, idx) => (
                <p key={idx} className={styles.msgLine}>
                  {line}
                </p>
              ))}
              {msg.action && (
                <button
                  type="button"
                  className={styles.routeBtn}
                  onClick={() => onNavigate(msg.action.route)}
                >
                  <span>{msg.action.label}</span>
                  <FaArrowRight />
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested topics */}
      <div className={styles.topicsSection}>
        <span className={styles.topicsLabel}>Explore a topic</span>
        <div className={styles.topicsGrid}>
          {topics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              className={styles.topicChip}
              onClick={() => onSelectTopic(topic.id)}
            >
              {topic.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clearly-marked v2 placeholder input (honest, non-misleading) */}
      <div className={styles.inputFooter}>
        <div className={styles.placeholderInput} aria-disabled="true">
          <FaLock className={styles.lockIcon} aria-hidden="true" />
          <span>AI chat (LLM + RAG) coming in v2 — pick a topic above</span>
        </div>
      </div>
    </section>
  );
};

export default React.memo(GideonChatPanel);
