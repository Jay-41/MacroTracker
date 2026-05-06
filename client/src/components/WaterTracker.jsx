import { useState, useEffect } from 'react';
import { getWater, updateWater, todayStr } from '../api';
import styles from '../styles/WaterTracker.module.css';

const GLASS_ML = 250;

export default function WaterTracker({ goal = 2500 }) {
  const [amount, setAmount] = useState(0);
  const today = todayStr();

  useEffect(() => {
    getWater(today).then(d => setAmount(d.amount_ml));
  }, [today]);

  const set = async (ml) => {
    const clamped = Math.max(0, ml);
    setAmount(clamped);
    await updateWater(today, clamped);
  };

  const glasses = Math.round(amount / GLASS_ML);
  const totalGlasses = Math.ceil(goal / GLASS_ML);
  const pct = Math.min(amount / goal * 100, 100);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.title}>Water Intake</span>
        <span className={styles.amount}>{(amount / 1000).toFixed(1)}L / {(goal / 1000).toFixed(1)}L</span>
      </div>

      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>

      <div className={styles.glasses}>
        {Array.from({ length: totalGlasses }).map((_, i) => (
          <button
            key={i}
            className={`${styles.glass} ${i < glasses ? styles.filled : ''}`}
            onClick={() => set(i < glasses ? i * GLASS_ML : (i + 1) * GLASS_ML)}
            title={`${(i + 1) * GLASS_ML}ml`}
          >
            💧
          </button>
        ))}
      </div>

      <div className={styles.btns}>
        <button className={styles.btn} onClick={() => set(amount - GLASS_ML)}>−250ml</button>
        <button className={styles.btnPrimary} onClick={() => set(amount + GLASS_ML)}>+250ml</button>
      </div>
    </div>
  );
}
