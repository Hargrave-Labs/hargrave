import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface FrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * A laptop screen for a 16:10 clip: the portfolio's zinc frame (flat, hairline edge, no
 * shadow) with concentric corners, 24px outside and 16px inside, 32px and 20px from md.
 */
export function DesktopFrame({ children, className }: FrameProps) {
  return (
    <div className={cn('rounded-3xl border border-white/10 bg-zinc-900 p-2 md:rounded-[2rem] md:p-3', className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-zinc-800 md:rounded-[1.25rem]">{children}</div>
    </div>
  );
}

/** A phone screen for a portrait clip (720 by 1558), in the same material as DesktopFrame. */
export function PhoneFrame({ children, className }: FrameProps) {
  return (
    <div className={cn('rounded-[2rem] border border-white/10 bg-zinc-900 p-2 md:p-3', className)}>
      <div className="relative aspect-[720/1558] overflow-hidden rounded-[1.5rem] bg-zinc-800 md:rounded-[1.25rem]">
        {children}
      </div>
    </div>
  );
}
