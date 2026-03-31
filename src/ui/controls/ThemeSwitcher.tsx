import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../../foundation/i18n/index.ts';
import { useTheme } from '../../theme/index.ts';

export function ThemeSwitcher() {
  const { t, locale } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const displayName = theme.name[locale] ?? theme.name.en;

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: 'none',
          border: '1px solid rgba(255,255,255,0.15)',
          color: 'var(--color-text, #e0e0e0)',
          fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
          fontSize: 13,
          padding: '4px 12px',
          borderRadius: 'var(--radius-button, 8px)',
          cursor: 'pointer',
          transition: 'background 0.2s, border-color 0.2s',
        }}
        title={t('theme.switch')}
      >
        {displayName}
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: 4,
            minWidth: 140,
            background: 'var(--color-surface, #1a1a2e)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 'var(--radius-card, 12px)',
            overflow: 'hidden',
            zIndex: 25,
          }}
        >
          <button
            onClick={() => {
              setTheme(theme.id);
              setOpen(false);
            }}
            style={{
              display: 'block',
              width: '100%',
              padding: '8px 14px',
              background: 'none',
              border: 'none',
              color: 'var(--color-text, #e0e0e0)',
              fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
              fontSize: 13,
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            {t('theme.scientific')}
          </button>
        </div>
      )}
    </div>
  );
}
