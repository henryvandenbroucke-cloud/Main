// cast.js — the hat-tax short. Sam wears the taxed top hat; the Taxman (from the window-tax short) hunts unstamped hats;
// the round Hatter runs the shop and tries the name trick; the hooded Forger copies duty stamps in an attic.
export const SAM = { color: '#ff7a2a', top: 'coat', hair: 'side', hairColor: '#5a3420', hat: 'tophat', hatColor: '#1e1a24', bandColor: '#8a2a3a' };
export const SAM_BARE = { color: '#ff7a2a', top: 'coat', hair: 'side', hairColor: '#5a3420' };            // hat in hand / flying off
export const TAXMAN = { color: '#5b2f73', top: 'coat', hair: 'short', hairColor: '#8a8580', hat: 'tricorn', hatColor: '#15121c', mustache: true, glasses: true };
export const TAXMAN_BARE = { ...TAXMAN, hat: null };
export const HATTER = { color: '#2f8a5a', top: 'waistcoat', color2: '#f4efe2', hair: 'curly', hairColor: '#d0743a', mustache: true, tape: true, wide: 1.28 };
export const FORGER = { color: '#3a3448', top: 'coat', hair: 'short', hairColor: '#1f1a18', hood: '#2a2436' };
export const TOWNS = [
  { color: '#2f7ad6', top: 'dress', color2: '#ffffff', hair: 'bun', hairColor: '#7a4a2a' },
  { color: '#3aa36a', top: 'coat', hair: 'short', hairColor: '#2d2220', hat: 'tricorn', hatColor: '#2a2238' },
  { color: '#d6455a', top: 'dress', color2: '#ffe6c8', hair: 'curly', hairColor: '#e0b060' },
];
export const CAST = [SAM, TAXMAN, HATTER, FORGER, ...TOWNS];
