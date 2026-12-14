// The home hero's legibility scrim, laid over its aurora: a dark pool anchored top-left
// (radial) plus a diagonal falloff (linear), stacked so the headline and subhead zone
// reads as near-black however bright the aurora gets. It reaches about the left two thirds
// and top 75%, so the end of the desktop headline's long first line ("...and automation")
// is covered too, while the swirl in the right and bottom stays clear. The intro fades the
// same scrim in as it settles into the hero, so the two match at the hand-off.
export const HERO_SCRIM =
  'radial-gradient(100% 80% at 8% 12%, rgba(4,6,5,0.72) 0%, rgba(4,6,5,0.44) 42%, rgba(4,6,5,0) 70%), ' +
  'linear-gradient(120deg, rgba(4,6,5,0.7) 0%, rgba(4,6,5,0.4) 40%, rgba(4,6,5,0) 66%)';
