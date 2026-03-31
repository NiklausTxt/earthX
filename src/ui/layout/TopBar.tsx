import { useTranslation } from '../../foundation/i18n/index.ts';
import { useUiStore } from '../../foundation/store/index.ts';
import { LanguageToggle } from '../controls/LanguageToggle.tsx';
import { ThemeSwitcher } from '../controls/ThemeSwitcher.tsx';
import styles from './TopBar.module.css';

export function TopBar() {
  const { t } = useTranslation();
  const toggleLeftPanel = useUiStore((s) => s.toggleLeftPanel);
  const leftPanelOpen = useUiStore((s) => s.leftPanelOpen);

  return (
    <header className={styles.topBar}>
      <div className={styles.left}>
        <button
          className={styles.menuBtn}
          onClick={toggleLeftPanel}
          aria-label={t('nav.search')}
        >
          {leftPanelOpen ? '✕' : '☰'}
        </button>
        <div className={styles.logo}>EarthX</div>
      </div>
      <div className={styles.controls}>
        <LanguageToggle />
        <ThemeSwitcher />
      </div>
    </header>
  );
}
