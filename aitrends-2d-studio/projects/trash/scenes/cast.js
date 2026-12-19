// cast.js — the trash-can short. Sam is "you", the visitor with the empty bottle; everyone else is local.
export const SAM = { color: '#ff7a2a', top: 'hoodie', hair: 'side', hairColor: '#5a3420' };
export const KEN = { color: '#2f3e66', top: 'shirt', tie: '#e04a3a', hair: 'short', hairColor: '#1f1a18' };          // office worker who carries his trash home
export const STAFF = { color: '#26335c', top: 'shirt', tie: '#3d7be0', hair: 'short', hairColor: '#1f1a18', hat: 'cap', hatColor: '#26335c' };
export const STAFF2 = { ...STAFF, hair: 'side', hairColor: '#2d2220', tie: '#ffd23f', mustache: true };
export const TOURISTS = [
  { color: '#ff6fa8', top: 'tee', hair: 'bun', hairColor: '#e8c060' },
  { color: '#22b8e0', top: 'hoodie', hair: 'spiky', hairColor: '#c8502a', glasses: true },
  { color: '#9ad13a', top: 'tee', hair: 'curly', hairColor: '#241a16' },
];
export const KIDS = [
  { color: '#f4f6fa', top: 'sailor', color2: '#26335c', skirt: true, hair: 'bob', hairColor: '#1f1a18', kid: true },
  { color: '#f4f6fa', top: 'sailor', color2: '#26335c', hair: 'short', hairColor: '#2d2220', kid: true },
  { color: '#f4f6fa', top: 'sailor', color2: '#26335c', skirt: true, hair: 'pony', hairColor: '#3a2a22', kid: true },
  { color: '#f4f6fa', top: 'sailor', color2: '#26335c', hair: 'spiky', hairColor: '#1f1a18', kid: true },
];
export const FAN = (i) => ({ color: '#1f5fd6', top: 'jersey', color2: '#ffffff', number: String([10, 7, 9, 4, 22, 15][i % 6]), hair: ['short', 'bob', 'side', 'pony', 'spiky', 'bun'][i % 6], hairColor: ['#1f1a18', '#2d2220', '#3a2a22'][i % 3] });
export const CAST = [SAM, KEN, STAFF, STAFF2, ...TOURISTS, ...KIDS];
