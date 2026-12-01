import { cn } from '@/lib/utils';

export function Progress({
  value,
  className,
  barClassName,
  showLabel = false,
  size = 'md',
}: {
  value: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  return (
    <div className="flex items-center gap-3">
      <div className={cn('flex-1 bg-ink-800 rounded-full overflow-hidden', height, className)}>
        <div
          className={cn('h-full bg-accent-500 rounded-full transition-all duration-500 ease-out', barClassName)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-medium text-ink-300 tabular-nums w-10 text-right">{Math.round(clamped)}%</span>
      )}
    </div>
  );
}
