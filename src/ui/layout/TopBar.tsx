import { useTranslation } from '../../foundation/i18n/index.ts';
import { LanguageToggle } from '../controls/LanguageToggle.tsx';
import { ThemeSwitcher } from '../controls/ThemeSwitcher.tsx';
import styles from './TopBar.module.css';

export function TopBar() {
  const { t } = useTranslation();

  return (
    <header className={styles.topBar}>
      <div className={styles.logo}>EarthX</div>
      <div className={styles.controls}>
        <LanguageToggle />
        <ThemeSwitcher />
        <button className={styles.aboutBtn}>{t('nav.about')}</button>
      </div>
    </header>
  );
}
