// cast.js — one look per recurring character. Keep colours identical in every shot.
// kind: 'diver' | 'astronaut' | 'person'; look overrides any colour from LOOKS in /engine/suit2d.js.
export const YOU_DIVER = { kind: 'diver', look: { tank: '#f2c21a', fins: '#2bb3a6', trim: '#e04a3a' } };      // "you" underwater
export const YOU_ASTRO = { kind: 'astronaut', look: { trim: '#ff7a2f' } };                                        // "you" in space
export const CAST = [YOU_DIVER, YOU_ASTRO];
