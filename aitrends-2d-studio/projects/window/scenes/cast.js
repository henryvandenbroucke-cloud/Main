// cast.js — the window-tax short. Sam is the Georgian homeowner dodging the tax; the taxman counts his windows.
export const SAM = { color: '#ff7a2a', top: 'coat', hair: 'side', hairColor: '#5a3420', hat: 'tricorn', hatColor: '#2a2238' };
export const SAM_BARE = { color: '#ff7a2a', top: 'coat', hair: 'side', hairColor: '#5a3420' };            // hat off (indoors)
export const TAXMAN = { color: '#5b2f73', top: 'coat', hair: 'short', hairColor: '#8a8580', hat: 'tricorn', hatColor: '#15121c', mustache: true, glasses: true };
export const DICKENS = { color: '#2f4a3a', top: 'shirt', tie: '#8a1f2e', hair: 'curly', hairColor: '#5a3a22', beard: true, mustache: true };
export const BANDIT = { color: '#2a2a3a', top: 'stripes', color2: '#f4f1ec', hair: 'short', hairColor: '#1f1a18', eyeMask: true, hat: 'beanie', hatColor: '#1a1424' };
export const TOWNS = [
  { color: '#2f7ad6', top: 'dress', color2: '#ffffff', hair: 'bun', hairColor: '#7a4a2a' },
  { color: '#3aa36a', top: 'coat', hair: 'short', hairColor: '#2d2220', hat: 'tophat', bandColor: '#3a6a4a' },
  { color: '#d6455a', top: 'dress', color2: '#ffe6c8', hair: 'curly', hairColor: '#e0b060' },
  { color: '#8a6a3a', top: 'coat', hair: 'spiky', hairColor: '#c8502a', mustache: true },
];
export const CAST = [SAM, TAXMAN, DICKENS, BANDIT, ...TOWNS];
