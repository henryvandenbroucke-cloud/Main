// cast.js — the Roman toilet-tax short (Weird Taxes #4). Rome, around AD 70, plus a modern Paris/Italy coda.
// Vespasian: wide, balding with grey side tufts, laurel wreath, purple toga with a gold border, smug.
// Titus: his young son, dark curls, laurel, white toga with a red border. Sam (the channel's orange bean) is a
// fuller in an orange tunic; the Taxman (purple, mustache) returns in a Roman tunic with a wax tablet.
export const VESP = { color: '#5a2a6a', top: 'toga', togaColor: '#7a2f8e', color2: '#e8c062', hair: 'messy', hairColor: '#b8b0a8', hat: 'laurel', hatColor: '#d8a82e', wide: 1.3 };
export const TITUS = { color: '#c8b89a', top: 'toga', togaColor: '#f4efe2', color2: '#b8282e', hair: 'curly', hairColor: '#2a1c14', hat: 'laurel', hatColor: '#4f9a3a' };
export const SAM = { color: '#ff7a2a', top: 'tunic', belt: '#6a3a1a', hair: 'side', hairColor: '#5a3420' };
export const SAM_NOW = { color: '#ff7a2a', top: 'hoodie', hair: 'side', hairColor: '#5a3420' };
export const TAXMAN = { color: '#5a3a7a', top: 'tunic', belt: '#e8c062', hair: 'short', hairColor: '#2a1c14', mustache: true };
export const SUET = { color: '#3a6a8a', top: 'toga', togaColor: '#f4efe2', color2: '#3a6a8a', hair: 'short', hairColor: '#6a4a2a' };
export const WRITER2 = { color: '#8a6a3a', top: 'toga', togaColor: '#efe6d2', color2: '#5a7a3a', hair: 'messy', hairColor: '#e8e4e0', beard: 'big', beardLen: 0.7, beardColor: '#e8e4e0' };
export const FULLERS = [
  { color: '#3a8a6a', top: 'tunic', belt: '#5a3a1a', hair: 'short', hairColor: '#1f1a18' },
  { color: '#c8a03a', top: 'tunic', belt: '#5a3a1a', hair: 'curly', hairColor: '#6a3a1a' },
  { color: '#4a6ab8', top: 'tunic', belt: '#3a2a1a', hair: 'short', hairColor: '#a86a3a', mustache: true },
];
export const CAST = [VESP, TITUS, SAM, SAM_NOW, TAXMAN, SUET, WRITER2, ...FULLERS];
