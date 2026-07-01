import React from 'react';

export default function Markdown({ content }) {
  if (!content) return null;

  // Split content by lines
  const lines = content.split('\n');
  const elements = [];
  let inList = false;
  let listItems = [];

  const parseInline = (text) => {
    // Basic bold and inline code parser
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    const splitParts = text.split(regex);

    return splitParts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} style={{ color: 'var(--text)', fontWeight: 650 }}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={index}
            style={{
              background: 'var(--surface-2)',
              padding: '0.15rem 0.35rem',
              borderRadius: '4px',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.85em',
              border: '1px solid var(--border)',
              color: '#3b82f6',
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  const flushList = (key) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key} style={{ margin: '0.5rem 0 1rem 1.5rem', paddingLeft: 0, listStyleType: 'disc' }}>
          {listItems.map((item, idx) => (
            <li key={idx} style={{ marginBottom: '0.45rem', lineHeight: 1.6, color: 'var(--text)' }}>
              {item}
            </li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check for headers
    if (line.startsWith('### ')) {
      flushList(`list-before-h3-${i}`);
      elements.push(
        <h4 key={`h3-${i}`} style={{ fontSize: '1rem', fontWeight: 700, margin: '1.25rem 0 0.5rem', color: 'white' }}>
          {parseInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      flushList(`list-before-h2-${i}`);
      elements.push(
        <h3 key={`h2-${i}`} style={{ fontSize: '1.15rem', fontWeight: 700, margin: '1.5rem 0 0.75rem', color: 'white', borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem' }}>
          {parseInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      flushList(`list-before-h1-${i}`);
      elements.push(
        <h2 key={`h1-${i}`} style={{ fontSize: '1.35rem', fontWeight: 700, margin: '1.75rem 0 1rem', color: 'white' }}>
          {parseInline(line.slice(2))}
        </h2>
      );
    }
    // Check for lists
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      inList = true;
      listItems.push(parseInline(line.slice(2)));
    }
    // Check for empty line
    else if (line.trim() === '') {
      flushList(`list-before-empty-${i}`);
    }
    // Normal paragraph
    else {
      flushList(`list-before-para-${i}`);
      elements.push(
        <p key={`p-${i}`} style={{ margin: '0 0 0.85rem', lineHeight: 1.6, color: 'var(--muted)' }}>
          {parseInline(line)}
        </p>
      );
    }
  }

  // Final flush
  flushList('list-final');

  return <div style={{ color: 'var(--text)' }}>{elements}</div>;
}
