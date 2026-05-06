import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import { getWeeklyProgress } from '../api';
import styles from '../styles/Progress.module.css';

function shortDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: '12px 16px',
      fontSize: 13,
    }}>
      <p style={{ fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>{label}</p>
      <p style={{ color: 'var(--accent-green)' }}>Consumed: {d?.calories ?? 0} kcal</p>
      <p style={{ color: 'var(--text-muted)' }}>Goal: {d?.goal_calories ?? 0} kcal</p>
      <p style={{ color: 'var(--accent-cyan)', marginTop: 4 }}>Protein: {d?.protein_g ?? 0}g</p>
    </div>
  );
};

export default function Progress() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getWeeklyProgress().then(setData);
  }, []);

  if (!data) return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Loading...</div>;

  const { days, stats } = data;
  const chartData = days.map(d => ({ ...d, name: shortDate(d.date) }));
  const hasAnyData = days.some(d => d.calories > 0);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Weekly Progress</h1>

      {/* Stats */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Avg Calories</span>
          <span className={styles.statVal}>{stats.avgCalories || '—'}</span>
          <span className={styles.statSub}>kcal / day</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Avg Protein</span>
          <span className={styles.statVal}>{stats.avgProtein || '—'}</span>
          <span className={styles.statSub}>g / day</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Goal</span>
          <span className={styles.statVal}>{days[0]?.goal_calories ?? '—'}</span>
          <span className={styles.statSub}>kcal target</span>
        </div>
        {stats.bestDay && (
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Best Day</span>
            <span className={styles.statVal}>{stats.bestDay.calories}</span>
            <span className={styles.statSub}>{shortDate(stats.bestDay.date)}</span>
            <span className={styles.bestDayTag}>Closest to goal</span>
          </div>
        )}
      </div>

      {/* Bar chart */}
      <div className={styles.chartCard}>
        <p className={styles.chartTitle}>7-Day Calorie Intake</p>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: 'var(--accent-green)' }} />
            Consumed
          </div>
          <div className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: 'var(--text-muted)', opacity: 0.5 }} />
            Goal
          </div>
        </div>

        {!hasAnyData ? (
          <div className={styles.empty}>No data yet — start logging meals to see your progress!</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <ReferenceLine
                y={days[0]?.goal_calories}
                stroke="var(--text-muted)"
                strokeDasharray="6 3"
                strokeOpacity={0.5}
              />
              <Bar dataKey="calories" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.calories > entry.goal_calories ? 'var(--accent-orange)' : 'var(--accent-green)'}
                    fillOpacity={entry.calories === 0 ? 0.2 : 1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Protein bar chart */}
      <div className={styles.chartCard}>
        <p className={styles.chartTitle}>7-Day Protein Intake</p>
        {!hasAnyData ? (
          <div className={styles.empty}>No data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10 }}
                labelStyle={{ color: 'var(--text-primary)', fontWeight: 700 }}
                itemStyle={{ color: 'var(--accent-cyan)' }}
                formatter={(v) => [`${v}g`, 'Protein']}
              />
              <ReferenceLine y={days[0]?.goal_protein} stroke="var(--accent-cyan)" strokeDasharray="6 3" strokeOpacity={0.5} />
              <Bar dataKey="protein_g" fill="var(--accent-cyan)" radius={[6, 6, 0, 0]} maxBarSize={48}
                fillOpacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
