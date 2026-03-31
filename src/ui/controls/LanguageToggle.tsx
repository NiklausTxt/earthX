import { useTranslation } from '../../foundation/i18n/index.ts';

export function LanguageToggle() {
  const { locale, setLocale } = useTranslation();

  const label = locale === 'zh' ? 'EN' : '\u4E2D';

  return (
    <button
      onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: 'none',
        border: '1px solid rgba(255,255,255,0.15)',
        color: 'var(--color-text, #e0e0e0)',
        fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
        fontSize: 12,
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.2s, border-color 0.2s',
      }}
      title={locale === 'zh' ? 'Switch to English' : '切换到中文'}
    >
      {label}
    </button>
  );
}
