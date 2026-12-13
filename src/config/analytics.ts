/**
 * Cloudflare Web Analytics: the free, cookieless beacon (no Worker, no paid plan).
 *
 * The token is hargravelabs.com's Web Analytics token from the Cloudflare dashboard (Web
 * Analytics → hargravelabs.com → Manage site, set to "Enable with JS Snippet installation", so
 * Cloudflare doesn't inject a second beacon). It isn't a secret: every page that runs the beacon
 * prints it. VITE_CF_WEB_ANALYTICS_TOKEN overrides it. With no token there's no beacon, and the
 * privacy policy then says the site runs no analytics, so the two can't disagree.
 */
export const CF_WEB_ANALYTICS_TOKEN: string =
  import.meta.env.VITE_CF_WEB_ANALYTICS_TOKEN || '09fe0c10b71d4225a14d10e317bf5fa8';

export const webAnalyticsOn = CF_WEB_ANALYTICS_TOKEN !== '';

/**
 * The marketing site only. The client portal (app.hargravelabs.com, and /portal on these hosts),
 * localhost and the workers.dev previews never load the beacon.
 */
const ANALYTICS_HOSTS = ['hargravelabs.com', 'www.hargravelabs.com'];

const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

/**
 * Adds Cloudflare's beacon once, on page load. It counts the first page and then follows the
 * app's own route changes itself (its SPA mode is on by default), so nothing else calls it.
 */
export function startWebAnalytics(): void {
  if (!webAnalyticsOn) return;
  const { hostname, pathname } = window.location;
  if (!ANALYTICS_HOSTS.includes(hostname) || pathname.startsWith('/portal')) return;
  if (document.querySelector(`script[src="${BEACON_SRC}"]`)) return;

  const script = document.createElement('script');
  script.defer = true;
  script.src = BEACON_SRC;
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN }));
  document.head.appendChild(script);
}
