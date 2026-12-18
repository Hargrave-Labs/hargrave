// The state behind a one-question-at-a-time form: which step shows, which way the last move
// went (so the next step rises from below going forward and drops in from above going back),
// where keyboard focus lands when the new step appears, and the draft kept for the tab.
import { useCallback, useEffect, useRef, useState } from 'react';
import { clearDraft, draftJson, readDraft, writeDraft, type DraftSpec } from '../../lib/draft';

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

/**
 * The steps of a form whose last step is always "check and send": every other step is one
 * question. initialIndex opens a restored draft where it left off.
 */
export function useStepFlow(total: number, initialIndex = 0) {
  const [index, setIndex] = useState(() => Math.max(0, Math.min(total - 1, initialIndex)));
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
    /** The questions before the last step, which checks the answers and sends. */
    questions: total - 1,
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

/**
 * Where a restored draft picks up: the step it was on, or the first step with an answer that
 * still fails its check if that comes sooner, so a draft never skips past a question.
 */
export function resumeStep<F extends string>(
  steps: readonly { fields: readonly F[] }[],
  saved: number,
  failing: (field: F) => boolean
) {
  const last = steps.length - 1;
  const open = steps.findIndex((step) => step.fields.some(failing));
  return Math.max(0, Math.min(saved, open === -1 ? last : open, last));
}

/** The draft this tab kept for the form, read once as it mounts; null when there's none. */
export function useSavedDraft<V extends object>(spec: DraftSpec<V>) {
  const [draft] = useState(() => readDraft(spec.key, spec.fields, spec.empty));
  return draft;
}

/**
 * Mirrors the form's answers, step and draft id (if any) to this tab's sessionStorage as they
 * change. Returns the function to call once the form is sent: it removes the draft, and nothing
 * is written after it.
 */
export function useDraftMirror<V extends object>(spec: DraftSpec<V>, values: V, step: number, id?: string) {
  const { key, fields, empty } = spec;
  const done = useRef(false);
  const json = draftJson(fields, values, step, empty, id);
  useEffect(() => {
    if (!done.current) writeDraft(key, json);
  }, [key, json]);
  return useCallback(() => {
    done.current = true;
    clearDraft(key);
  }, [key]);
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
