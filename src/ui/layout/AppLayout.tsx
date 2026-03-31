import type { ReactNode } from 'react';
import { useUiStore } from '../../foundation/store/index.ts';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children: ReactNode;
  leftPanel?: ReactNode;
}

export function AppLayout({ children, leftPanel }: AppLayoutProps) {
  const leftPanelOpen = useUiStore((s) => s.leftPanelOpen);

  return (
    <div className={styles.layout}>
      <div className={styles.globeArea}>{children}</div>

      {leftPanel && (
        <div
          className={`${styles.leftPanel} ${!leftPanelOpen ? styles.leftPanelHidden : ''}`}
        >
          {leftPanel}
        </div>
      )}
    </div>
  );
}
