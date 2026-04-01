import { useState } from 'react';
import type { Species } from '../../../foundation/types/index.ts';
import { useTranslation } from '../../../foundation/i18n/index.ts';
import styles from './BirdListPanel.module.css';

interface BirdListPanelProps {
  species: Species[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onSearch?: (query: string) => Promise<Species[]>;
}

const CONSERVATION_COLORS: Record<string, string> = {
  LC: '#4caf50',
  NT: '#ff9800',
  VU: '#ff5722',
  EN: '#f44336',
  CR: '#9c27b0',
  EW: '#795548',
  EX: '#795548',
  DD: '#9e9e9e',
};

export function BirdListPanel({ species, selectedId, onSelect }: BirdListPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useTranslation();

  return (
    <aside
      className={`${styles.panel} ${collapsed ? styles.collapsed : ''}`}
      style={
        {
          '--panel-width': collapsed ? '0px' : '300px',
        } as React.CSSProperties
      }
    >
      <button
        className={styles.toggleBtn}
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Expand' : 'Collapse'}
      >
        {collapsed ? '\u25B6' : '\u25C0'}
      </button>

      {!collapsed && (
        <div className={styles.inner}>
          {/* Title */}
          <h2 className={styles.title}>{t('species.title')}</h2>

          {/* List */}
          <ul className={styles.list}>
            {species.map((s) => (
              <li
                key={s.id}
                className={`${styles.item} ${s.id === selectedId ? styles.selected : ''}`}
                onClick={() => onSelect(s.id)}
              >
                {s.image ? (
                  <img src={s.image} alt={s.name.zh} className={styles.thumb} />
                ) : (
                  <div className={styles.thumbPlaceholder}>
                    {(s.name.zh[0] ?? '?').toUpperCase()}
                  </div>
                )}
                <div className={styles.itemBody}>
                  <div className={styles.itemName}>{s.name.zh}</div>
                  <div className={styles.itemScientific}>{s.scientificName}</div>
                </div>
                <span
                  className={styles.statusBadge}
                  style={{
                    backgroundColor:
                      CONSERVATION_COLORS[s.conservationStatus] ?? '#9e9e9e',
                  }}
                >
                  {s.conservationStatus}
                </span>
              </li>
            ))}
            {species.length === 0 && (
              <li className={styles.empty}>{t('species.noData')}</li>
            )}
          </ul>
        </div>
      )}
    </aside>
  );
}
