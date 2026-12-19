// cast.js — the beard-tax short (Weird Taxes #3). Moscow, 1698–1772.
// Peter: tall, green uniform with red lapels, tricorn, dark shoulder-length hair, small moustache, clean-shaven.
// The Merchant (our token holder) in a blue kaftan with a huge chestnut beard; boyars in fur hats and long beards;
// a peasant in a felt cap; the gate guard in a red kaftan; the policeman in a dark-green coat.
export const PETER = { color: '#2e6e45', top: 'uniform', color2: '#c0282e', hair: 'long', hairColor: '#2a1c14', mustache: true, hat: 'tricorn', hatColor: '#1e1a24' };
export const PETER_BARE = { ...PETER, hat: null };
export const MERCHANT = { color: '#2f5fa8', top: 'kaftan', color2: '#e8c062', hair: 'short', hairColor: '#7a4a26', beard: 'big', beardLen: 1.0, beardColor: '#8a5530', hat: 'kolpak', hatColor: '#3a2e5a', furColor: '#5a3a24' };
export const MERCHANT_BARE = { ...MERCHANT, beard: null };
export const BOYARS = [
  { color: '#a8323a', top: 'kaftan', color2: '#e8c062', hair: 'short', hairColor: '#3a2a20', beard: 'big', beardLen: 1.25, beardColor: '#4a3426', hat: 'boyar', hatColor: '#5a3a24', hatTop: '#c0282e' },
  { color: '#6a3a8a', top: 'kaftan', color2: '#e8c062', hair: 'short', hairColor: '#c8c4c0', beard: 'big', beardLen: 1.35, beardColor: '#e8e4e0', hat: 'boyar', hatColor: '#3a2a20', hatTop: '#2f5fa8' },
  { color: '#2a7a6a', top: 'kaftan', color2: '#f4efe2', hair: 'short', hairColor: '#c86a2a', beard: 'big', beardLen: 1.1, beardColor: '#c8702e', hat: 'boyar', hatColor: '#6a4a30', hatTop: '#e8c062' },
  { color: '#b8702a', top: 'kaftan', color2: '#f4efe2', hair: 'short', hairColor: '#1f1a18', beard: 'big', beardLen: 1.2, beardColor: '#2a2220', hat: 'boyar', hatColor: '#4a3020', hatTop: '#2a7a3a' },
];
export const shaven = (c) => ({ ...c, beard: null });
export const COURTIER = { color: '#8a2a5a', top: 'kaftan', color2: '#e8c062', hair: 'short', hairColor: '#3a2a20', beard: 'big', beardLen: 0.85, beardColor: '#5a3a24', hat: 'boyar', hatColor: '#5a3a24', hatTop: '#e8c062' };
export const PEASANT = { color: '#8a7a5a', top: 'coat', hair: 'short', hairColor: '#a87040', beard: 'big', beardLen: 0.75, beardColor: '#b0783e', hat: 'kolpak', hatColor: '#a8906a', furColor: '#6a5038' };
export const GUARD = { color: '#b8282e', top: 'kaftan', color2: '#e8c062', hair: 'short', hairColor: '#2a1c14', mustache: true, hat: 'guard', hatColor: '#b8282e', furColor: '#3a2a20' };
export const POLICE = { color: '#2a4a3a', top: 'uniform', color2: '#c0282e', hair: 'short', hairColor: '#1f1a18', mustache: true, hat: 'tricorn', hatColor: '#1e1a24' };
export const HIDER = { color: '#5a6a8a', top: 'coat', hair: 'short', hairColor: '#4a3020', beard: 'big', beardLen: 0.9, beardColor: '#5a3a22', hat: 'kolpak', hatColor: '#5a4a3a', furColor: '#3a2a20' };
export const CAST = [PETER, MERCHANT, ...BOYARS, COURTIER, PEASANT, GUARD, POLICE, HIDER];
