import { useTranslation } from '../../foundation/i18n/index.ts';
import styles from './LoadingOverlay.module.css';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({ visible, message }: LoadingOverlayProps) {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.spinner} />
      <div className={styles.message}>{message ?? t('common.loading')}</div>
    </div>
  );
}
