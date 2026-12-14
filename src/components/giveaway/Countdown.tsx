import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';

const UNITS = [
  ['days', 86_400_000],
  ['hours', 3_600_000],
  ['mins', 60_000],
  ['secs', 1_000],
] as const;

function split(ms: number) {
  let rest = Math.max(0, ms);
  return UNITS.map(([label, size]) => {
    const value = Math.floor(rest / size);
    rest -= value * size;
    return { label, value: String(value).padStart(2, '0') };
  });
}

/** One digit in a window one line tall: a new value rolls up from below as the old leaves above. */
function Digit({ char }: { char: string }) {
  const reduce = useReducedMotion();
  // Under reduced motion the digit simply changes: no roll, and nothing left over mid-exit.
  if (reduce) {
    return <span className="inline-flex h-[1em] w-[0.62em] items-center justify-center">{char}</span>;
  }
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.span
          key={char}
          className="absolute inset-0 flex items-center justify-center"
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * The time left until entries close, in days, hours, minutes and seconds, each digit rolling as
 * it changes. Real numbers from the closing time, so it's drawn for the eye only (aria-hidden):
 * the closing date is written out beside it for everyone.
 */
export function Countdown({ to, className }: { to: Date; className?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div aria-hidden="true" className={cn('flex gap-2 sm:gap-3', className)}>
      {split(to.getTime() - now).map((unit) => (
        <div
          key={unit.label}
          className="min-w-[4.25rem] rounded-xl border border-white/10 bg-white/[0.04] px-3 pt-3 pb-2 sm:min-w-[4.75rem]"
        >
          <span className="flex text-[1.75rem] leading-none font-semibold font-stretch-semi-expanded tracking-[-0.02em] text-bone tabular-nums sm:text-[2rem]">
            {unit.value.split('').map((char, i) => (
              <Digit key={i} char={char} />
            ))}
          </span>
          <span className="mt-1.5 block text-sm text-white/55">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
