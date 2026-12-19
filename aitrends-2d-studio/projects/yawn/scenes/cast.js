// cast.js — the yawn short. One signature body colour per recurring character, identical in every shot.
export const SAM = { color: '#ff7a2a', top: 'hoodie', hair: 'side', hairColor: '#5a3420' };            // "you": the hero, opens and closes the video
export const MOM = { color: '#1fb5a3', top: 'dress', color2: '#ffffff', hair: 'bob', hairColor: '#2d2220' };
export const DAD = { color: '#3d7be0', top: 'stripes', color2: '#5b95f0', hair: 'short', hairColor: '#1f1a18', mustache: true };
export const KID = { color: '#ffcc2e', top: 'overalls', color2: '#3d6fd6', hair: 'pony', hairColor: '#c8502a', kid: true };
export const JO = { color: '#3fbf5f', top: 'tee', hair: 'curly', hairColor: '#241a16', glasses: true };       // friend
export const PAT = { color: '#8a5ad6', top: 'shirt', tie: '#ffd23f', hair: 'side', hairColor: '#b88a3a' };      // coworker, barely known
export const STRANGER = { color: '#7d8596', top: 'coat', hair: 'short', hairColor: '#1f1a18', hat: 'beanie', hatColor: '#e0403a' };
export const DOC = { color: '#3d7be0', top: 'lab', hair: 'messy', hairColor: '#b9b9c4', glasses: true };       // scientist
export const SUBJECTS = [
  { color: '#ff6fa8', top: 'tee', hair: 'bun', hairColor: '#e8c060' },
  { color: '#22b8e0', top: 'hoodie', hair: 'spiky', hairColor: '#1f1a18' },
  { color: '#9ad13a', top: 'tee', hair: 'long', hairColor: '#6a3a20' },
  { color: '#ef4b4b', top: 'stripes', color2: '#ff7b7b', hair: 'short', hairColor: '#5a3420' },
  { color: '#4a5bd6', top: 'tee', hair: 'pony', hairColor: '#1f1a18' },
];
export const CAST = [SAM, MOM, DAD, KID, JO, PAT, STRANGER, DOC, ...SUBJECTS];
