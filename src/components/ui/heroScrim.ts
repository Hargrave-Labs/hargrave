// The home hero's legibility scrim, laid over its aurora: a dark pool anchored top-left
// (radial) plus a diagonal falloff (linear), stacked so the headline and subhead zone
// (about the left 55% and top 70%) reads as near-black however bright the aurora gets,
// while the right and bottom stay clear. The intro fades the same scrim in as it settles
// into the hero, so the two match at the hand-off.
export const HERO_SCRIM =
  'radial-gradient(85% 75% at 8% 12%, rgba(4,6,5,0.72) 0%, rgba(4,6,5,0.44) 40%, rgba(4,6,5,0) 68%), ' +
  'linear-gradient(120deg, rgba(4,6,5,0.7) 0%, rgba(4,6,5,0.38) 34%, rgba(4,6,5,0) 60%)';
