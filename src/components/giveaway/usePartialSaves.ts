// The giveaway form's answers, saved as the visitor goes (/api/giveaway-partial on the
// hargrave-forms Worker), so an entry that isn't finished can still be followed up about
// finishing it. From the first step with a valid email or mobile, every Next saves; a page
// being hidden or closed sends what hasn't been saved yet by navigator.sendBeacon. Saves are
// fire and forget: the form never waits for one, except that sending the entry first lets a
// save already on its way land (briefly), so the entry completes that record instead of
// racing it. Each save also carries the time on the page and the furthest step, for the
// Worker's logs.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  beaconPartial,
  captureTracking,
  hasContact,
  partialAnswers,
  partialPayload,
  savePartial,
  type Engagement,
  type EntryValues,
} from '../../lib/giveaway';

/** How long sending the entry waits for a save already on its way. */
const SETTLE_MS = 4_000;

interface Snapshot {
  values: EntryValues;
  /** The step showing, counted from 1. */
  step: number;
  furthest: number;
}

interface Options {
  draftId: string;
  /** The page token from GET /api/giveaway-entry, or null while it hasn't come. */
  startToken: () => string | null;
  /** Asks for a new page token after the Worker refused one as too old. */
  refreshToken: () => Promise<string | null>;
}

export function usePartialSaves({ draftId, startToken, refreshToken }: Options) {
  const ref = useRef<string | undefined>(undefined);
  /** The answers (as JSON) and furthest step last saved, to tell when something is unsent. */
  const saved = useRef<{ answers: string; furthest: number } | null>(null);
  /** The answers on their way now, if a save is in flight. */
  const sending = useRef<string | null>(null);
  const inFlight = useRef<Promise<void> | null>(null);
  const queued = useRef<Snapshot | null>(null);
  const latest = useRef<Snapshot | null>(null);
  /** The entry is in (or entries closed): nothing more is saved. */
  const stopped = useRef(false);
  /** The entry is being sent: no saves meanwhile. */
  const paused = useRef(false);
  const options = useRef({ draftId, startToken, refreshToken });
  useLayoutEffect(() => {
    options.current = { draftId, startToken, refreshToken };
  });

  const payloadFor = useCallback(
    (snap: Snapshot, token: string) =>
      partialPayload(partialAnswers(snap.values), {
        draftId: options.current.draftId,
        ref: ref.current,
        step: snap.step,
        furthestStep: snap.furthest,
        started: token,
        honeypot: snap.values.company_site,
        tracking: captureTracking(),
      }),
    []
  );

  const run = useCallback(async () => {
    while (queued.current && !stopped.current && !paused.current) {
      const snap = queued.current;
      queued.current = null;
      let token = options.current.startToken();
      if (!token) continue; // no page token yet: the next Next or the beacon tries again
      const answers = JSON.stringify(partialAnswers(snap.values));
      sending.current = answers;
      let result = await savePartial(payloadFor(snap, token));
      if (result.kind === 'reload') {
        token = await options.current.refreshToken();
        if (token) result = await savePartial(payloadFor(snap, token));
      }
      sending.current = null;
      if (result.kind === 'saved') {
        if (result.ref) ref.current = result.ref;
        saved.current = { answers, furthest: snap.furthest };
      } else if (result.kind === 'closed') {
        stopped.current = true;
      }
    }
  }, [payloadFor]);

  /** After a Next: saves the answers so far, once they hold a valid email or mobile. */
  const save = useCallback(
    (values: EntryValues, step: number, furthest: number) => {
      latest.current = { values, step, furthest };
      if (stopped.current || paused.current || !hasContact(values)) return;
      queued.current = { values, step, furthest };
      if (inFlight.current) return; // the loop picks up the newest answers when it's free
      inFlight.current = run().finally(() => {
        inFlight.current = null;
      });
    },
    [run]
  );

  /** Keeps the newest answers for the beacon, without saving them. Call on every change. */
  const track = useCallback((values: EntryValues, step: number, furthest: number) => {
    latest.current = { values, step, furthest };
  }, []);

  // The page is being hidden or closed: send what hasn't been saved, if anything.
  useEffect(() => {
    const flush = () => {
      const snap = latest.current;
      if (!snap || stopped.current || paused.current || !hasContact(snap.values)) return;
      const answers = JSON.stringify(partialAnswers(snap.values));
      const last = saved.current;
      if (last && last.answers === answers && last.furthest >= snap.furthest) return;
      if (sending.current === answers) return; // on its way already (keepalive)
      // The first save is still on its way: a second one now could make a second record.
      if (sending.current !== null && !ref.current) return;
      const token = options.current.startToken();
      if (!token) return;
      if (beaconPartial(payloadFor(snap, token))) saved.current = { answers, furthest: snap.furthest };
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
    };
  }, [payloadFor]);

  /** Before sending the entry: no more saves, and a save on its way gets a moment to land. */
  const settle = useCallback(async () => {
    paused.current = true;
    queued.current = null;
    if (inFlight.current) await Promise.race([inFlight.current, new Promise((resolve) => setTimeout(resolve, SETTLE_MS))]);
  }, []);

  /** The entry didn't go through: saves carry on. */
  const resume = useCallback(() => {
    paused.current = false;
  }, []);

  /** The entry is in, or entries have closed: nothing more is saved. */
  const stop = useCallback(() => {
    stopped.current = true;
    queued.current = null;
  }, []);

  /** What goes with the entry: the draft id, the partial record's reference, time on page, furthest step. */
  const engagement = useCallback(
    (furthest: number): Engagement => ({
      draft_id: options.current.draftId,
      partial_ref: ref.current,
      time_on_page_ms: Math.round(performance.now()),
      furthest_step: furthest,
    }),
    []
  );

  // One object for the life of the form, so effects that depend on it don't re-run each render.
  return useMemo(() => ({ save, track, settle, resume, stop, engagement }), [save, track, settle, resume, stop, engagement]);
}
