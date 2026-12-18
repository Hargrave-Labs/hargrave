import { cn } from '../../lib/utils';

/**
 * The Christmas cue in the hero, taken from the "Nan's giving away a website" ad: the gold
 * ribbon and bow on Nan's present, drawn as fine lines. It sits in the hero's bottom corner as
 * if the card were the present, the ribbon running off its edges and fading out towards the
 * text, kept faint and small so it never competes with the headline or the button. The bow
 * draws itself in once, after the hero arrives (the .gw-bow lines, in the page's timeline).
 */
export function GiftRibbon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      className={cn('pointer-events-none', className)}
    >
      <defs>
        {/* The ribbon fades in from nothing towards the text, and runs on off the card's edge. */}
        <linearGradient id="gw-ribbon-h" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E6C77E" stopOpacity="0" />
          <stop offset="0.45" stopColor="#E6C77E" stopOpacity="0.55" />
          <stop offset="1" stopColor="#E6C77E" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="gw-ribbon-v" x1="0" y1="0" x2="0" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E6C77E" stopOpacity="0" />
          <stop offset="0.45" stopColor="#E6C77E" stopOpacity="0.55" />
          <stop offset="1" stopColor="#E6C77E" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* The two bands of ribbon, crossing under the bow. */}
      <g strokeWidth="1">
        <path d="M0 87.5H160M0 96.5H160" stroke="url(#gw-ribbon-h)" />
        <path d="M87.5 0V160M96.5 0V160" stroke="url(#gw-ribbon-v)" />
      </g>

      {/* The bow: two loops, the knot and two tails. */}
      <g
        stroke="#E6C77E"
        strokeOpacity="0.85"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="gw-bow" pathLength={1} d="M88 88C76 74 58 66 54 76C50 86 70 92 88 92" />
        <path className="gw-bow" pathLength={1} d="M96 88C108 74 126 66 130 76C134 86 114 92 96 92" />
        <path className="gw-bow" pathLength={1} d="M82 80C70 74 62 74 61 78M102 80C114 74 122 74 123 78" />
        <rect className="gw-bow" pathLength={1} x="87" y="86" width="10" height="8" rx="2.5" />
        <path className="gw-bow" pathLength={1} d="M89 94C86 104 81 114 73 122C70 125 69 127 70 129" />
        <path className="gw-bow" pathLength={1} d="M95 94C98 104 103 114 111 122C114 125 115 127 114 129" />
      </g>
    </svg>
  );
}
