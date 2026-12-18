// A form's unsent answers and the question it was on, kept in this tab's sessionStorage so a
// reload (or a look at the terms in the same tab) doesn't lose them. Gone once the form is
// sent, and when the tab closes. Only what the visitor typed is kept, and a form's random draft
// id: never a token from the Worker or Turnstile, the honeypot or a consent box. Storage that's off or full (private mode)
// just means there's no draft.

export interface Draft<V> {
  values: V;
  /** The step the visitor was on. */
  step: number;
  /** The form's draft id, when it has one (the giveaway's partial saves are filed under it). */
  id?: string;
}

const DRAFT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Where a form keeps its draft, which of its fields go in it, and the form's empty values. */
export interface DraftSpec<V extends object> {
  key: string;
  fields: readonly (keyof V & string)[];
  empty: V;
}

function storage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * The draft as it would be stored: the listed fields, the step and the draft id (if any), or
 * null when there's nothing worth keeping (every listed field still at its starting value, on
 * the first step).
 */
export function draftJson<V extends object>(
  fields: readonly (keyof V & string)[],
  values: V,
  step: number,
  empty: V,
  id?: string
): string | null {
  const kept: Record<string, unknown> = {};
  let typed = false;
  for (const field of fields) {
    kept[field] = values[field];
    if (values[field] !== empty[field]) typed = true;
  }
  return typed || step > 0 ? JSON.stringify(id ? { values: kept, step, id } : { values: kept, step }) : null;
}

/** Stores a draft from draftJson, or removes the key when it's null. */
export function writeDraft(key: string, json: string | null) {
  try {
    if (json === null) storage()?.removeItem(key);
    else storage()?.setItem(key, json);
  } catch {
    // Storage off or full: the form works the same, without a draft.
  }
}

/**
 * The stored draft laid over the empty values: only the listed fields, and only where the
 * stored value has the same type. Null when there's no draft, it can't be read or storage is off.
 */
export function readDraft<V extends object>(key: string, fields: readonly (keyof V & string)[], empty: V): Draft<V> | null {
  try {
    const raw = storage()?.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { values?: Record<string, unknown>; step?: unknown; id?: unknown } | null;
    const stored = parsed?.values;
    if (!stored || typeof stored !== 'object') return null;
    const values = { ...empty };
    for (const field of fields) {
      const value = stored[field];
      if (typeof value === typeof empty[field]) values[field] = value as V[typeof field];
    }
    const step = typeof parsed.step === 'number' && Number.isInteger(parsed.step) && parsed.step > 0 ? parsed.step : 0;
    const id = typeof parsed.id === 'string' && DRAFT_ID.test(parsed.id) ? parsed.id : undefined;
    return id ? { values, step, id } : { values, step };
  } catch {
    return null;
  }
}

export function clearDraft(key: string) {
  writeDraft(key, null);
}
