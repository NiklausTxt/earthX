import type { ReactNode } from 'react';
import { useUiStore } from '../../foundation/store/index.ts';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children: ReactNode;
  leftPanel?: ReactNode;
  rightPanel?: ReactNode;
}

export function AppLayout({ children, leftPanel, rightPanel }: AppLayoutProps) {
  const leftPanelOpen = useUiStore((s) => s.leftPanelOpen);
  const rightPanelOpen = useUiStore((s) => s.rightPanelOpen);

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

      {rightPanel && (
        <div
          className={`${styles.rightPanel} ${!rightPanelOpen ? styles.rightPanelHidden : ''}`}
        >
          {rightPanel}
        </div>
      )}
    </div>
  );
}
