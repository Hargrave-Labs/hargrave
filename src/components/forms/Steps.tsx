// The parts of a one-question-at-a-time form on a night band: the step count with its bar,
// the panel each question rises into, the choice tiles, the answers to check before sending
// and the row with the button. The giveaway entry and the contact form share them.
import { useEffect, useRef, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn, focusRing, prefersReducedMotion } from '../../lib/utils';
import { FieldError } from '../ui/Field';
import { modifierKeyLabel, questionClass, type Direction, type FocusRequest, type StepFlow } from './stepFlow';

const EASE_SMOOTH = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.4, 0, 1, 1] as const;

/** Underlined text as a button: the secondary action beside a pill ("Back", "Change"). */
export function TextButton({ className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm text-sm font-medium text-white',
        'underline decoration-white/40 decoration-1 underline-offset-[5px] hover:decoration-white',
        'transition-[text-decoration-color] duration-200 ease-[var(--ease-out)]',
        focusRing,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * Above the question: "Question 2 of 6" (the last step, which checks the answers and sends,
 * reads "Check and send"), Back once there's somewhere to go back to, and the bar, one segment
 * a question, filling in emerald as the visitor moves on and full on the last step. The text
 * carries the count for screen readers; the bar is drawn for the eye only.
 */
export function StepHeader({ flow, done = false }: { flow: StepFlow; done?: boolean }) {
  const { index, questions, isLast } = flow;
  const filled = done || isLast ? questions : index + 1;
  return (
    <div className="mb-8">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="text-sm font-medium text-white/60">
          {isLast ? (
            'Check and send'
          ) : (
            <>
              Question <span className="tabular-nums">{index + 1}</span> of{' '}
              <span className="tabular-nums">{questions}</span>
            </>
          )}
        </p>
        {index > 0 && !done && (
          <TextButton onClick={flow.back} className="no-underline hover:underline">
            <svg
              className="h-4 w-4 transition-[translate] duration-200 ease-[var(--ease-out)] group-hover:-translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
              focusable="false"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back
          </TextButton>
        )}
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-1.5">
        {Array.from({ length: questions }, (_, i) => (
          <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <span
              className={cn(
                'absolute inset-0 origin-left rounded-full bg-emerald-400',
                'transition-[scale] duration-500 ease-[var(--ease-smooth)]',
                i < filled ? 'scale-x-100' : 'scale-x-0'
              )}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Moves focus into a step as it arrives, when a step change asked for it. */
function FocusOnArrival({ requestRef }: { requestRef: RefObject<FocusRequest> }) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const wanted = requestRef.current;
    if (!wanted.pending) return;
    requestRef.current = { pending: false };
    const panel = marker.current?.parentElement;
    const target =
      (wanted.id ? document.getElementById(wanted.id) : null) ??
      panel?.querySelector<HTMLElement>('[data-step-focus]');
    target?.focus({ preventScroll: true });

    // A shorter step can leave the form's top above the screen (under the nav): bring it back.
    const form = panel?.closest('form');
    const top = form?.getBoundingClientRect().top ?? 0;
    if (top < 96) window.scrollBy({ top: top - 112, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [requestRef]);
  return <span ref={marker} hidden />;
}

/**
 * The current step. Going forward, the old question lifts away and the new one rises 20px into
 * place; going back, the reverse. Transform and opacity only, and still under reduced motion.
 */
export function StepPanel({ flow, stepKey, children }: { flow: StepFlow; stepKey: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  const rise = reduce ? 0 : 20;
  const lift = reduce ? 0 : 12;
  return (
    <AnimatePresence mode="wait" initial={false} custom={flow.direction}>
      <motion.div
        key={stepKey}
        custom={flow.direction}
        variants={{
          enter: (d: Direction) => ({ opacity: 0, y: rise * d }),
          center: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.45, ease: EASE_SMOOTH } },
          exit: (d: Direction) => ({
            opacity: 0,
            y: -lift * d,
            transition: { duration: reduce ? 0 : 0.16, ease: EASE_IN },
          }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
      >
        <FocusOnArrival requestRef={flow.focus} />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * The key hint beside the button ("or press Enter", "⌘ Enter"), only where the main pointer is a
 * mouse or trackpad that can hover: never on phones and tablets, where it means nothing.
 */
export function EnterHint({ withModifier = false }: { withModifier?: boolean }) {
  const key = 'rounded-md border border-white/20 bg-white/[0.04] px-1.5 py-0.5 font-sans text-xs font-medium text-white/85';
  return (
    <p aria-hidden="true" className="hidden items-center gap-2 text-sm text-white/55 [@media(hover:hover)_and_(pointer:fine)]:flex">
      or press
      {withModifier && <kbd className={key}>{modifierKeyLabel()}</kbd>}
      <kbd className={key}>Enter ↵</kbd>
    </p>
  );
}

/** Below the question: the one pill, then the key hint on wider screens. */
export function StepActions({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      {children}
      {hint}
    </div>
  );
}

const LETTERS = 'ABCDEFGHIJ';

interface ChoiceGroupProps {
  /** The group's name, and the prefix of each option's id. */
  name: string;
  legend: ReactNode;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  /** Called when an option is picked with a click, a tap or its letter: the form moves on. */
  onPick: (value: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
}

/**
 * A question with a short list of answers, as tiles: each a radio, with its letter shown where
 * there's a keyboard and a fine pointer. A click, a tap or the letter key picks one and moves
 * on; arrow keys just move the choice (the radio group's own keys), and Enter then goes on.
 */
export function ChoiceGroup({ name, legend, options, value, onChange, onPick, hint, error }: ChoiceGroupProps) {
  // A pointer press, so the radio's click (also fired by arrow keys) can tell a tap from a key.
  const byPointer = useRef(false);
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;
  const focusIndex = Math.max(0, options.indexOf(value));

  const onKeyDown = (e: KeyboardEvent<HTMLFieldSetElement>) => {
    byPointer.current = false;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const letter = LETTERS.indexOf(e.key.toUpperCase());
    const digit = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
    const picked = e.key.length === 1 ? (letter >= 0 ? letter : digit) : -1;
    if (picked >= 0 && picked < options.length) {
      e.preventDefault();
      document.getElementById(`${name}-${picked}`)?.focus();
      onPick(options[picked]);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <fieldset
      onKeyDown={onKeyDown}
      onPointerDown={() => (byPointer.current = true)}
      aria-describedby={[hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined}
    >
      <legend className={questionClass}>{legend}</legend>
      <div className="grid gap-3">
        {options.map((option, i) => (
          <label
            key={option}
            className={cn(
              'group/choice flex min-h-12 cursor-pointer items-center gap-4 rounded-xl border px-4 py-2',
              'border-white/20 bg-white/[0.04] text-white',
              'transition-[border-color,background-color,scale] duration-200 ease-[var(--ease-out)]',
              'hover:border-white/40 hover:bg-white/[0.06] active:scale-[0.985]',
              'has-checked:border-bone has-checked:bg-white/[0.08]',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-300'
            )}
          >
            <input
              type="radio"
              id={`${name}-${i}`}
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              onClick={() => byPointer.current && onPick(option)}
              data-step-focus={i === focusIndex ? '' : undefined}
              className="sr-only"
            />
            {/* The letter key that picks it: only for a keyboard and fine pointer, where it works. */}
            <span
              aria-hidden="true"
              className={cn(
                'hidden size-7 shrink-0 items-center justify-center rounded-md border text-xs font-medium pointer-fine:inline-flex',
                'border-white/20 text-white/85 transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out)]',
                'group-has-checked/choice:border-bone group-has-checked/choice:bg-bone group-has-checked/choice:text-night'
              )}
            >
              {LETTERS[i]}
            </span>
            <span className="text-base">{option}</span>
            <svg
              className={cn(
                'ml-auto h-5 w-5 shrink-0 text-emerald-300 opacity-0 scale-60',
                'transition-[opacity,scale] duration-300 ease-[var(--ease-out)]',
                'group-has-checked/choice:scale-100 group-has-checked/choice:opacity-100'
              )}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.25}
              aria-hidden="true"
              focusable="false"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </label>
        ))}
      </div>
      {hint && (
        <p id={hintId} className="mt-3 text-sm text-white/55">
          {hint}
        </p>
      )}
      {error && (
        <FieldError id={errorId} tone="night">
          {error}
        </FieldError>
      )}
    </fieldset>
  );
}

export interface ReviewItem {
  label: string;
  /** The answer as it'll be sent; empty shows "Not given". */
  value: ReactNode;
  /** The step that asks it, opened by "Change". */
  step: number;
  /** Long answers (a message) show their first three lines. */
  clamp?: boolean;
}

/** The answers to check before sending, each with a Change button that opens its step. */
export function ReviewList({ items, onChange }: { items: ReviewItem[]; onChange: (step: number) => void }) {
  return (
    <dl className="divide-y divide-white/10 border-y border-white/10">
      {items.map((item) => (
        <div key={item.label} className="flex items-start gap-4 py-3">
          <div className="min-w-0 flex-1">
            <dt className="text-sm text-white/55">{item.label}</dt>
            <dd
              className={cn(
                'mt-1 text-base text-white [overflow-wrap:anywhere]',
                item.clamp && 'line-clamp-3 whitespace-pre-line'
              )}
            >
              {item.value || <span className="text-white/55">Not given</span>}
            </dd>
          </div>
          <TextButton onClick={() => onChange(item.step)} className="-my-1">
            Change<span className="sr-only"> {item.label.toLowerCase()}</span>
          </TextButton>
        </div>
      ))}
    </dl>
  );
}
