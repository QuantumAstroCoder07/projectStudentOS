import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'gray' | 'blue' | 'green' | 'yellow' | 'red' | 'purple';

const variants: Record<Variant, string> = {
  gray: 'bg-ink-800 text-ink-300',
  blue: 'bg-accent-500/15 text-accent-400',
  green: 'bg-success/15 text-success',
  yellow: 'bg-warning/15 text-warning',
  red: 'bg-error/15 text-error',
  purple: 'bg-purple-500/15 text-purple-400',
};

export function Badge({
  children,
  variant = 'gray',
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return <span className={cn('badge', variants[variant], className)}>{children}</span>;
}
