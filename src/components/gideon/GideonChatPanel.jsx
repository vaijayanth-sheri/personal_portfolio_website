import React, { useEffect, useRef, useState } from 'react';
import { FaTimes, FaRedo, FaEyeSlash, FaPaperPlane } from 'react-icons/fa';
import { GIDEON_AVATAR } from '../../gideon/animation/spriteConfig';
import { MAX_VISITOR_MESSAGE_LENGTH } from '../../gideon/chat/conversationController';
import GideonMessageContent from './GideonMessageContent';
import styles from './GideonChatPanel.module.css';

const GideonChatPanel = ({
  isOpen,
  isLoading,
  error,
  messages,
  starters,
  activeZone,
  isMobile,
  anchorSide = 'right',
  onSendMessage,
  onClearError,
  onReset,
  onClose,
  onDisableGideon,
}) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (isOpen && !isMobile) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMobile]);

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

  const hasConversationStarted = messages.length > 1;
  const trimmedLength = inputValue.trim().length;
  const remainingChars = MAX_VISITOR_MESSAGE_LENGTH - inputValue.length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmedLength || isLoading) return;
    const toSend = inputValue;
    setInputValue('');
    onSendMessage(toSend);
  };

  const handleStarterClick = (label) => {
    if (isLoading) return;
    setInputValue('');
    onSendMessage(label);
  };

  return (
    <section
      className={`${styles.panel} ${sideClass}`}
      role="dialog"
      aria-label="Gideon Portfolio Companion Chat"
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
              Portfolio Companion · {activeZone}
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

      {/* Conversation feed */}
      <div className={styles.messages} role="log" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={msg.sender === 'visitor' ? styles.msgVisitor : styles.msgGideon}
          >
            <div className={styles.msgBubble}>
              {msg.isStreaming && !msg.text ? (
                <div className={styles.typingIndicator} aria-label="Gideon is thinking">
                  <span />
                  <span />
                  <span />
                </div>
              ) : (
                <GideonMessageContent text={msg.text} />
              )}

              {!msg.isStreaming && msg.sources && msg.sources.length > 0 && (
                <div className={styles.sourcesRow} aria-label="Knowledge sources">
                  <span className={styles.sourcesLabel}>Sources:</span>
                  {msg.sources.slice(0, 3).map((src, idx) => (
                    <span key={`${src.title}-${idx}`} className={styles.sourceTag}>
                      {src.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Inline graceful error banner */}
      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button
            type="button"
            className={styles.errorDismiss}
            onClick={onClearError}
            aria-label="Dismiss error"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Suggested conversation starters (shown before first visitor message) */}
      {!hasConversationStarted && starters.length > 0 && (
        <div className={styles.startersSection}>
          <span className={styles.startersLabel}>Try asking</span>
          <div className={styles.startersGrid}>
            {starters.map((starter) => (
              <button
                key={starter.id}
                type="button"
                className={styles.starterChip}
                disabled={isLoading}
                onClick={() => handleStarterClick(starter.label)}
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live message composer */}
      <form className={styles.composer} onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          className={styles.textInput}
          value={inputValue}
          onChange={(e) => {
            if (error) onClearError();
            setInputValue(e.target.value);
          }}
          placeholder="Ask Gideon about Sheri or his projects..."
          maxLength={MAX_VISITOR_MESSAGE_LENGTH}
          disabled={isLoading}
          aria-label="Ask Gideon a question"
        />
        <button
          type="submit"
          className={styles.sendBtn}
          disabled={isLoading || trimmedLength === 0}
          aria-label="Send message"
          title="Send message"
        >
          <FaPaperPlane />
        </button>
      </form>
      {remainingChars <= 100 && (
        <div className={styles.charCount} aria-live="polite">
          {remainingChars} characters left
        </div>
      )}
    </section>
  );
};

export default React.memo(GideonChatPanel);
