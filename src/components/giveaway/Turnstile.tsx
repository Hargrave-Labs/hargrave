import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { loadTurnstile } from './loadTurnstile';

// Cloudflare Turnstile, rendered explicitly so the script loads only where a form needs it
// (the giveaway page, and the contact form once it's near the screen).
// https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/

export interface TurnstileHandle {
  /** A fresh challenge: a token is single use, so reset after every send that used one. */
  reset: () => void;
}

interface TurnstileProps {
  siteKey: string;
  /**
   * Which form this check is for. The endpoint checks it, so a token made for one form can't
   * be spent on another.
   */
  action?: string;
  /** Called with a token when the check passes, and with '' when it expires or fails. */
  onToken: (token: string) => void;
  className?: string;
}

/**
 * The person check, in Turnstile's dark theme for the night band, sized to its column. It
 * runs out of sight and shows only when the visitor has a challenge to do (interaction-only),
 * so Cloudflare's own branding doesn't sit on the send step for everyone.
 */
export const Turnstile = forwardRef<TurnstileHandle, TurnstileProps>(function Turnstile(
  { siteKey, action = 'giveaway-entry', onToken, className },
  ref
) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  // The latest callback, so the widget never holds a stale one.
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      onTokenRef.current('');
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !container.current) return;
        widgetId.current = api.render(container.current, {
          sitekey: siteKey,
          theme: 'dark',
          size: 'flexible',
          appearance: 'interaction-only',
          action,
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(''),
          'error-callback': () => onTokenRef.current(''),
        });
      })
      .catch(() => onTokenRef.current(''));
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey, action]);

  return <div ref={container} className={className} />;
});
