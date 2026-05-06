import { useEffect, useState } from 'react';
import { getGoals, updateGoals } from '../api';
import styles from '../styles/Goals.module.css';

export default function Goals() {
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    getGoals().then(g => setForm({ ...g }));
  }, []);

  if (!form) return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Loading...</div>;

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const macroCals = Math.round(form.protein_g * 4 + form.carbs_g * 4 + form.fat_g * 9);
  const diff = macroCals - form.calories;
  const hasWarning = Math.abs(diff) > 10;

  const handleSave = async (e) => {
    e.preventDefault();
    await updateGoals({
      calories: +form.calories,
      protein_g: +form.protein_g,
      carbs_g: +form.carbs_g,
      fat_g: +form.fat_g,
      current_weight: form.current_weight ? +form.current_weight : null,
      target_weight: form.target_weight ? +form.target_weight : null,
      weight_unit: form.weight_unit,
      water_goal_ml: +form.water_goal_ml,
    });
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  };

  return (
    <form className={styles.page} onSubmit={handleSave}>
      <h1 className={styles.pageTitle}>Goals</h1>

      {/* Calorie goal */}
      <div className={styles.card}>
        <p className={styles.cardTitle}>Daily Calorie Goal</p>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>Target calories (kcal/day)</label>
          <input
            type="number" min="800" max="10000"
            value={form.calories}
            onChange={e => set('calories', e.target.value)}
          />
        </div>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>Daily water goal (ml)</label>
          <input
            type="number" min="500" max="10000" step="250"
            value={form.water_goal_ml}
            onChange={e => set('water_goal_ml', e.target.value)}
          />
        </div>
      </div>

      {/* Macro goals */}
      <div className={styles.card}>
        <p className={styles.cardTitle}>Macro Goals</p>
        <div className={styles.grid}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Protein (g)</label>
            <input type="number" min="0" value={form.protein_g} onChange={e => set('protein_g', e.target.value)} />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Carbohydrates (g)</label>
            <input type="number" min="0" value={form.carbs_g} onChange={e => set('carbs_g', e.target.value)} />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Fat (g)</label>
            <input type="number" min="0" value={form.fat_g} onChange={e => set('fat_g', e.target.value)} />
          </div>
        </div>

        <div className={styles.macroCalcRow}>
          <span>Macro calories total</span>
          <span className={styles.macroCalcVal}>{macroCals} kcal</span>
        </div>

        {hasWarning && (
          <div className={styles.warning}>
            <span className={styles.warningIcon}>⚠️</span>
            <span>
              Your macro calories ({macroCals} kcal) {diff > 0 ? 'exceed' : 'fall short of'} your
              calorie goal ({form.calories} kcal) by <strong>{Math.abs(diff)} kcal</strong>.
              Adjust macros or calorie goal to align them.
            </span>
          </div>
        )}
      </div>

      {/* Weight goals */}
      <div className={styles.card}>
        <p className={styles.cardTitle}>Weight Goals</p>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>Weight unit</label>
          <div className={styles.unitToggle}>
            {['lbs', 'kg'].map(u => (
              <button
                key={u} type="button"
                className={`${styles.unitBtn} ${form.weight_unit === u ? styles.active : ''}`}
                onClick={() => set('weight_unit', u)}
              >{u}</button>
            ))}
          </div>
        </div>
        <div className={styles.grid}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Current weight ({form.weight_unit})</label>
            <input
              type="number" step="0.1" min="0"
              placeholder="e.g. 175"
              value={form.current_weight || ''}
              onChange={e => set('current_weight', e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Target weight ({form.weight_unit})</label>
            <input
              type="number" step="0.1" min="0"
              placeholder="e.g. 160"
              value={form.target_weight || ''}
              onChange={e => set('target_weight', e.target.value)}
            />
          </div>
        </div>
      </div>

      <button type="submit" className={styles.saveBtn}>Save Goals</button>

      {toast && <div className={styles.toast}>✓ Goals saved!</div>}
    </form>
  );
}
