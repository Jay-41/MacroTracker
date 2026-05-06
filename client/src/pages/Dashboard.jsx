import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getGoals, getFoodLog, todayStr } from '../api';
import ProgressRing from '../components/ProgressRing';
import MacroBar from '../components/MacroBar';
import WaterTracker from '../components/WaterTracker';
import styles from '../styles/Dashboard.module.css';

const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];
const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snacks: '🍎' };

function greetingFor() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const [goals, setGoals] = useState(null);
  const [log, setLog] = useState(null);
  const today = todayStr();

  useEffect(() => {
    Promise.all([getGoals(), getFoodLog(today)]).then(([g, l]) => {
      setGoals(g);
      setLog(l);
    });
  }, [today]);

  if (!goals || !log) {
    return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Loading...</div>;
  }

  const { totals, meals } = log;
  const remaining = goals.calories - totals.calories;

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className={styles.page}>
      <div className={styles.dateHeader}>
        <h1 className={styles.greeting}>{greetingFor()} 👋</h1>
        <p className={styles.date}>{dateLabel}</p>
      </div>

      {/* Calorie ring + macros */}
      <div className={styles.topRow}>
        <div className={styles.ringWrap}>
          <ProgressRing
            value={totals.calories}
            max={goals.calories}
            size={180}
            strokeWidth={14}
            color="var(--accent-green)"
            label={remaining >= 0 ? remaining.toLocaleString() : `+${Math.abs(remaining)}`}
            sublabel={remaining >= 0 ? 'kcal left' : 'kcal over'}
          />
          <p className={styles.ringLabel}>{totals.calories} / {goals.calories} kcal</p>
        </div>

        <div className={styles.macros}>
          <MacroBar
            label="Protein"
            consumed={totals.protein_g}
            goal={goals.protein_g}
            color="var(--accent-cyan)"
          />
          <MacroBar
            label="Carbs"
            consumed={totals.carbs_g}
            goal={goals.carbs_g}
            color="var(--accent-orange)"
          />
          <MacroBar
            label="Fat"
            consumed={totals.fat_g}
            goal={goals.fat_g}
            color="var(--accent-purple)"
          />
        </div>
      </div>

      {/* Meal breakdown */}
      <div className={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className={styles.sectionTitle}>Today's Meals</h2>
          <Link to="/log" style={{ fontSize: 13, color: 'var(--accent-cyan)', fontWeight: 600 }}>
            + Add Food →
          </Link>
        </div>
        <div className={styles.meals}>
          {MEALS.map(meal => {
            const items = meals[meal] || [];
            const mealCals = items.reduce((s, i) => s + i.calories, 0);
            return (
              <div key={meal} className={styles.mealCard}>
                <div className={styles.mealHeader}>
                  <span className={styles.mealName}>
                    {MEAL_ICONS[meal]} {meal.charAt(0).toUpperCase() + meal.slice(1)}
                  </span>
                </div>
                <div>
                  <div className={styles.mealCals}>{mealCals}</div>
                  <div className={styles.mealCalsLabel}>kcal</div>
                </div>
                <div className={styles.mealItems}>
                  {items.length === 0
                    ? <p className={styles.mealEmpty}>Nothing logged yet</p>
                    : items.slice(0, 3).map(i => (
                        <p key={i.id} className={styles.mealItem}>
                          {i.name} — {i.calories} kcal
                        </p>
                      ))
                  }
                  {items.length > 3 && (
                    <p className={styles.mealItem} style={{ color: 'var(--text-muted)' }}>
                      +{items.length - 3} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Water */}
      <WaterTracker goal={goals.water_goal_ml} />
    </div>
  );
}
