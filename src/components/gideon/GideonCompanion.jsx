import React from 'react';
import { useGideon } from '../../gideon/hooks/useGideon';
import { movementConfig } from '../../gideon/config/movementConfig';
import GideonCharacter from './GideonCharacter';
import GideonBubble from './GideonBubble';
import GideonChatPanel from './GideonChatPanel';
import GideonControls from './GideonControls';
import styles from './GideonCompanion.module.css';

const GideonCompanion = () => {
  const {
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
  } = useGideon();

  if (!enabled) {
    return <GideonControls enabled={false} onEnable={() => setEnabled(true)} />;
  }

  const currentX = positionRef.current.x;
  const anchorSide = currentX + characterSize.width / 2 > viewport.width / 2 ? 'right' : 'left';
  const bubbleAlign =
    currentX < 130 ? 'left' : currentX > viewport.width - 210 ? 'right' : 'center';

  return (
    <div
      className={styles.overlay}
      style={{ zIndex: movementConfig.zIndex }}
      aria-label="Gideon companion layer"
    >
      {/* Floating viewport-relative character container (moved via direct CSS transform) */}
      <div
        ref={characterContainerRef}
        className={styles.characterAnchor}
        data-gideon-self="true"
      >
        <GideonBubble
          text={interaction.isOpen ? null : bubbleText}
          align={bubbleAlign}
          onClick={handleCharacterClick}
        />
        <GideonCharacter
          spriteSrc={spriteSrc}
          state={gideonState}
          facing={facing}
          isTurning={isTurning}
          size={characterSize}
          reducedMotion={viewport.prefersReducedMotion}
          isChatOpen={interaction.isOpen}
          onClick={handleCharacterClick}
        />
      </div>

      {/* Interaction panel */}
      <GideonChatPanel
        isOpen={interaction.isOpen}
        isLoading={interaction.isLoading}
        error={interaction.error}
        messages={interaction.messages}
        starters={interaction.starters}
        activeZone={activeZone}
        isMobile={viewport.isMobile}
        anchorSide={anchorSide}
        onSendMessage={handleSendMessage}
        onClearError={handleClearError}
        onReset={handleResetChat}
        onClose={handleCloseChat}
        onDisableGideon={() => setEnabled(false)}
      />
    </div>
  );
};

export default GideonCompanion;
