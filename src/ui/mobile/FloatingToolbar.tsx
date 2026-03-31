import { useUiStore } from '../../foundation/store/index.ts';
import { useTranslation } from '../../foundation/i18n/index.ts';

export function FloatingToolbar() {
  const { t } = useTranslation();
  const isMobile = useUiStore((s) => s.isMobile);
  const toggleSearch = useUiStore((s) => s.toggleSearch);
  const toggleLeftPanel = useUiStore((s) => s.toggleLeftPanel);
  const toggleRightPanel = useUiStore((s) => s.toggleRightPanel);

  if (!isMobile) return null;

  const btnStyle: React.CSSProperties = {
    width: 44,
    height: 44,
    borderRadius: '50%',
    background: 'rgba(10, 10, 26, 0.8)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: 'var(--color-text, #e0e0e0)',
    fontSize: 18,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s',
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 48,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: 12,
        zIndex: 20,
      }}
    >
      <button style={btnStyle} onClick={toggleSearch} title={t('nav.search')}>
        &#x1F50D;
      </button>
      <button style={btnStyle} onClick={toggleLeftPanel} title={t('species.title')}>
        &#x1F426;
      </button>
      <button style={btnStyle} onClick={toggleRightPanel} title="Map controls">
        &#x1F5FA;
      </button>
    </div>
  );
}
