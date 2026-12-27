import React from 'react';
import styles from './GideonChatPanel.module.css';

function isSafeUrl(url) {
  if (!url) return false;
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  );
}

/**
 * Safely renders inline Markdown (**bold**, *italic*, `code`, [label](url),
 * bare https:// URLs, and bare email addresses) as React nodes without innerHTML.
 */
function renderInline(text, keyPrefix = 'in') {
  const tokenRegex =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*|(https?:\/\/[^\s<>)]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}))/g;

  const nodes = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const [
      ,
      ,
      mdLinkLabel,
      mdLinkUrl,
      boldText,
      codeText,
      italicText,
      bareUrl,
      bareEmail,
    ] = match;

    if (mdLinkLabel && mdLinkUrl && isSafeUrl(mdLinkUrl)) {
      const isMail = mdLinkUrl.toLowerCase().startsWith('mailto:');
      nodes.push(
        <a
          key={`${keyPrefix}-ml-${idx++}`}
          href={mdLinkUrl}
          className={styles.msgLink}
          {...(isMail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {mdLinkLabel}
        </a>
      );
    } else if (boldText) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className={styles.msgBold}>
          {renderInline(boldText, `${keyPrefix}-bi-${idx}`)}
        </strong>
      );
    } else if (codeText) {
      nodes.push(
        <code key={`${keyPrefix}-c-${idx++}`} className={styles.msgCode}>
          {codeText}
        </code>
      );
    } else if (italicText) {
      nodes.push(<em key={`${keyPrefix}-i-${idx++}`}>{italicText}</em>);
    } else if (bareUrl && isSafeUrl(bareUrl)) {
      // Strip trailing sentence punctuation from bare URLs
      const cleaned = bareUrl.replace(/[.,;!?]+$/, '');
      const trailing = bareUrl.slice(cleaned.length);
      nodes.push(
        <a
          key={`${keyPrefix}-bu-${idx++}`}
          href={cleaned}
          className={styles.msgLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          {cleaned}
        </a>
      );
      if (trailing) nodes.push(trailing);
    } else if (bareEmail) {
      nodes.push(
        <a
          key={`${keyPrefix}-be-${idx++}`}
          href={`mailto:${bareEmail}`}
          className={styles.msgLink}
        >
          {bareEmail}
        </a>
      );
    } else {
      nodes.push(match[0]);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

const GideonMessageContent = ({ text }) => {
  if (!text) return null;

  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = () => {
    if (listItems.length === 0) return;
    const ListTag = listType === 'ol' ? 'ol' : 'ul';
    blocks.push(
      <ListTag key={`list-${blocks.length}`} className={styles.msgList}>
        {listItems.map((item, i) => (
          <li key={i} className={styles.msgListItem}>
            {renderInline(item, `li-${blocks.length}-${i}`)}
          </li>
        ))}
      </ListTag>
    );
    listItems = [];
    listType = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    const ulMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);

    if (ulMatch) {
      if (listType === 'ol') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1]);
    } else if (olMatch) {
      if (listType === 'ul') flushList();
      listType = 'ol';
      listItems.push(olMatch[1]);
    } else {
      flushList();
      blocks.push(
        <p key={`p-${blocks.length}`} className={styles.msgLine}>
          {renderInline(trimmed, `p-${blocks.length}`)}
        </p>
      );
    }
  }

  flushList();

  return <>{blocks}</>;
};

export default React.memo(GideonMessageContent);
