// The state behind a one-question-at-a-time form: which step shows, which way the last move
// went (so the next step rises from below going forward and drops in from above going back),
// and where keyboard focus lands when the new step appears.
import { useRef, useState } from 'react';

export type Direction = 1 | -1;

/** Set before a step change; the arriving step reads it once and moves focus there. */
export interface FocusRequest {
  pending: boolean;
  /** A control's id, or undefined for the step's own first control ([data-step-focus]). */
  id?: string;
}

interface GoOptions {
  /** Focus this control once the step has arrived (a field with an error). */
  focusId?: string;
  /** Opened from the last step's "Change": the step's button then goes straight back. */
  editing?: boolean;
}

export function useStepFlow(total: number) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>(1);
  const [editing, setEditing] = useState(false);
  const focus = useRef<FocusRequest>({ pending: false });
  const movedAt = useRef(0);

  const goTo = (to: number, options: GoOptions = {}) => {
    const target = Math.max(0, Math.min(total - 1, to));
    setEditing(options.editing ?? false);
    if (target === index) {
      // Already here (an error on the last step): just move focus.
      const id = options.focusId;
      if (id) requestAnimationFrame(() => document.getElementById(id)?.focus());
      return;
    }
    focus.current = { pending: true, id: options.focusId };
    movedAt.current = Date.now();
    setDirection(target > index ? 1 : -1);
    setIndex(target);
  };

  return {
    index,
    total,
    direction,
    editing,
    focus,
    isLast: index === total - 1,
    goTo,
    /** On from this step: the next one, or back to the last step when it was opened from there. */
    advance: () => goTo(editing ? total - 1 : index + 1),
    back: () => goTo(index - 1),
    /**
     * True for a moment after a step change, while the new question arrives: a second Enter
     * pressed in that time is dropped, so it can't check (and fault) a question not yet seen.
     */
    settling: () => Date.now() - movedAt.current < 300,
  };
}

export type StepFlow = ReturnType<typeof useStepFlow>;

/** The step that asks for a field, so an error found on send can open it. */
export function stepOf<F extends string>(steps: readonly { fields: readonly F[] }[], field: F) {
  const i = steps.findIndex((step) => step.fields.includes(field));
  return i === -1 ? steps.length - 1 : i;
}

/** "Cmd" on a Mac, "Ctrl" elsewhere: the key that sends a long answer on with Enter. */
export function modifierKeyLabel() {
  return /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl';
}

/**
 * A step's question, set as the h3 size in bone: the visible label of its one control (or the
 * legend of its group), so a screen reader reads the question as focus arrives.
 */
export const questionClass =
  'mb-5 block text-xl font-semibold tracking-[-0.012em] leading-[1.2] text-balance text-bone sm:text-2xl';
