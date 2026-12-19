// cast.js — the blue-light short. Sam is the tourist at a Tokyo crossing; Kenji is the calm local; the Teacher explains
// "ao"; 1930 townsfolk in kimono call the new green light blue; the 1970s Official picks the bluest green.
export const SAM = { color: '#ff7a2a', top: 'hoodie', hair: 'side', hairColor: '#5a3420' };
export const KENJI = { color: '#5a6274', top: 'shirt', tie: '#2f8fd6', hair: 'short', hairColor: '#1f1a18', glasses: true };
export const TEACHER = { color: '#c8506a', top: 'shirt', tie: '#26335c', hair: 'bun', hairColor: '#2a1e18', glasses: true };
export const OFFICIAL = { color: '#7a6a4a', top: 'shirt', tie: '#b8402a', hair: 'side', hairColor: '#1f1a18', glasses: true, mustache: true };
export const TOWNS = [   // 1930 Hibiya crowd
  { color: '#3a5a8a', top: 'kimono', color2: '#e8c062', hair: 'bun', hairColor: '#1f1a18' },
  { color: '#4a4038', top: 'coat', hair: 'short', hairColor: '#1f1a18', hat: 'beanie', hatColor: '#2a2420' },
  { color: '#a8405a', top: 'kimono', color2: '#f4efe2', hair: 'bob', hairColor: '#1f1a18' },
  { color: '#5a6a4a', top: 'kimono', color2: '#2a2420', hair: 'short', hairColor: '#2d2220', mustache: true },
];
export const CAST = [SAM, KENJI, TEACHER, OFFICIAL, ...TOWNS];
