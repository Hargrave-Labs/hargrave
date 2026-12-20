// The ad tags that travel with a contact enquiry (src/lib/contact.ts), so the CRM can show which
// ad or site a lead came from.

/**
 * The visit's stored tags. The key is from the Christmas giveaway, which used this first (the
 * giveaway was archived in December 2026); it stays as it is so a visit's stored tags carry over.
 */
const TRACKING_KEY = 'hl-giveaway-tracking';
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;

export type Tracking = Partial<Record<(typeof TAGS)[number] | 'referrer' | 'landing_url', string>>;

/**
 * Reads the ad tags from the address on arrival and keeps them for the visit (sessionStorage),
 * so they survive a reload or a look at another page. A new set of tags (a fresh ad click)
 * replaces the old; a visit without tags keeps what's stored.
 */
export function captureTracking(): Tracking {
  let stored: Tracking = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(TRACKING_KEY) ?? '{}') as Tracking;
  } catch {
    stored = {};
  }

  const params = new URLSearchParams(window.location.search);
  const fresh: Tracking = {};
  for (const tag of TAGS) {
    const value = params.get(tag)?.trim();
    if (value) fresh[tag] = value.slice(0, 200);
  }

  let next = stored;
  if (Object.keys(fresh).length > 0) {
    next = { ...fresh };
    const referrer = externalReferrer();
    if (referrer) next.referrer = referrer;
  } else if (!stored.referrer) {
    const referrer = externalReferrer();
    if (referrer) next = { ...stored, referrer };
  }

  try {
    sessionStorage.setItem(TRACKING_KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage full: the tags still go with an enquiry made on this page.
  }
  return next;
}

/** The site that sent the visitor, when it isn't this one. */
function externalReferrer() {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    return ref && ref.origin !== window.location.origin ? ref.origin + ref.pathname : undefined;
  } catch {
    return undefined;
  }
}
