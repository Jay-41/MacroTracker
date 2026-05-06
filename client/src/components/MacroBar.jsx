import { useEffect, useState } from 'react';
import styles from '../styles/MacroBar.module.css';

export default function MacroBar({ label, consumed, goal, color }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(Math.min((consumed / (goal || 1)) * 100, 100)), 80);
    return () => clearTimeout(t);
  }, [consumed, goal]);

  const isOver = consumed > goal;
  const remaining = Math.max(goal - consumed, 0);

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.values}>
          <span style={{ color: isOver ? 'var(--accent-orange)' : 'var(--text-primary)', fontWeight: 600 }}>
            {Math.round(consumed)}
          </span>
          <span className={styles.divider}>/</span>
          <span className={styles.goal}>{goal}g</span>
          {!isOver && <span className={styles.rem}>{remaining}g left</span>}
          {isOver && <span className={styles.over}>+{Math.round(consumed - goal)}g over</span>}
        </span>
      </div>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{
            width: `${width}%`,
            background: isOver ? 'var(--accent-orange)' : color,
          }}
        />
      </div>
    </div>
  );
}
