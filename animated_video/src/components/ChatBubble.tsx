import type {ReactNode} from 'react';
import {colors, monoFamily} from '../styles/theme';

type ChatBubbleProps = {
  role: 'user' | 'assistant';
  children: ReactNode;
  metadata?: string[];
};

export const ChatBubble = ({role, children, metadata = []}: ChatBubbleProps) => {
  const isUser = role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        gap: 10,
        width: '100%',
      }}
    >
      <div
        style={{
          maxWidth: 440,
          padding: '18px 22px',
          borderRadius: isUser ? '24px 24px 8px 24px' : '24px 24px 24px 8px',
          background: isUser ? colors.blue : '#FFFFFF',
          color: isUser ? '#FFFFFF' : colors.navy,
          border: isUser ? '1px solid rgba(37,99,235,0.2)' : `1px solid ${colors.border}`,
          boxShadow: isUser ? '0 14px 34px rgba(37,99,235,0.24)' : '0 12px 30px rgba(15,23,42,0.08)',
          fontSize: 24,
          lineHeight: 1.32,
          fontWeight: 650,
        }}
      >
        {children}
      </div>

      {!isUser && metadata.length > 0 && (
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: 500}}>
          {metadata.map((item) => (
            <span
              key={item}
              style={{
                borderRadius: 999,
                background: colors.blueSoft,
                color: colors.blueDark,
                padding: '7px 10px',
                fontFamily: monoFamily,
                fontSize: 13,
                fontWeight: 900,
              }}
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
