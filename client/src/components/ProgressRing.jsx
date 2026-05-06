import { useEffect, useState } from 'react';

export default function ProgressRing({
  value = 0,
  max = 1,
  size = 200,
  strokeWidth = 14,
  color = 'var(--accent-green)',
  label,
  sublabel,
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { requestAnimationFrame(() => setMounted(true)); }, []);

  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);
  const offset = circ * (1 - (mounted ? pct : 0));
  const cx = size / 2;
  const cy = size / 2;

  const isOver = value > max;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="var(--bg-elevated)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={isOver ? 'var(--accent-orange)' : color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center',
      }}>
        {label && (
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: size * 0.13,
            fontWeight: 700,
            color: isOver ? 'var(--accent-orange)' : 'var(--text-primary)',
            lineHeight: 1,
          }}>{label}</span>
        )}
        {sublabel && (
          <span style={{
            fontSize: size * 0.07,
            color: 'var(--text-muted)',
            marginTop: 4,
            fontWeight: 500,
          }}>{sublabel}</span>
        )}
      </div>
    </div>
  );
}
