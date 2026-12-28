import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Detail that waits behind a tap on phones. Wide screens show it in place, with no control. */
export function Fold({
  label,
  className,
  children,
}: {
  label: string;
  /** For the control, where its own fill would not stand out. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <details className="fold">
      <summary
        className={cn(
          'flex h-11 w-fit cursor-pointer items-center gap-2 rounded-lg bg-lift px-4 font-sans text-[0.9375rem] font-medium hover:bg-tint',
          className,
        )}
      >
        {label}
        <ChevronDown aria-hidden="true" className="size-4 text-soft" />
      </summary>
      {children}
    </details>
  );
}
