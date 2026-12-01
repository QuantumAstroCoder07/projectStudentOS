import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * Animated circular progress ring used on "living" cards.
 * Animates from 0 to the target value on mount; respects reduced motion
 * because the transition is CSS-driven and the global reduced-motion rule
 * collapses transition durations.
 */
export function ProgressRing({
  value,
  size = 88,
  stroke = 8,
  label,
  sublabel,
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: ReactNode;
  sublabel?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setDisplayed(clamped);
      return;
    }
    const t = window.setTimeout(() => setDisplayed(clamped), 50);
    return () => window.clearTimeout(t);
  }, [clamped]);

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayed / 100) * circumference;
  const tone =
    clamped >= 70 ? 'text-success' : clamped >= 40 ? 'text-accent-500' : 'text-error';

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-ink-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={cn('transition-[stroke-dashoffset] duration-1000 ease-out', tone)}
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-ink-100 tabular-nums">{label ?? `${Math.round(clamped)}%`}</span>
        {sublabel && <span className="text-[10px] text-ink-400 leading-tight">{sublabel}</span>}
      </div>
    </div>
  );
}

/*
 * Seven-day study activity bars. Bar heights animate in on mount.
 */
export function WeeklyBars({
  data,
  targetMinutes,
  className,
}: {
  data: { label: string; minutes: number; isToday: boolean }[];
  targetMinutes?: number;
  className?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setReady(true);
      return;
    }
    const t = window.setTimeout(() => setReady(true), 50);
    return () => window.clearTimeout(t);
  }, []);

  const max = Math.max(targetMinutes ?? 0, ...data.map((d) => d.minutes), 30);

  return (
    <div className={cn('flex items-end gap-2 h-24', className)}>
      {data.map((d, i) => {
        const pct = (d.minutes / max) * 100;
        const hit = targetMinutes ? d.minutes >= targetMinutes : false;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
            <div className="w-full flex-1 flex items-end">
              <div
                className={cn(
                  'w-full rounded-md transition-all duration-700 ease-out',
                  hit ? 'bg-success/80' : d.minutes > 0 ? 'bg-accent-500/70' : 'bg-ink-800',
                  d.isToday && !hit && d.minutes > 0 && 'bg-accent-500'
                )}
                style={{
                  height: ready ? `${Math.max(pct, d.minutes > 0 ? 6 : 3)}%` : '3%',
                  transitionDelay: `${i * 60}ms`,
                }}
                title={`${d.minutes} min`}
              />
            </div>
            <span className={cn('text-[10px]', d.isToday ? 'text-accent-400 font-semibold' : 'text-ink-500')}>
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
