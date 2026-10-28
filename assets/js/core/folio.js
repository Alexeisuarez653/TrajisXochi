const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createFolio(existing = [], now = new Date(), rng = Math.random) {
  const year = new Date(now).getFullYear();
  const taken = new Set(Array.isArray(existing) ? existing : []);

  for (let attempt = 0; attempt < 60; attempt += 1) {
    let code = '';
    for (let i = 0; i < 4; i += 1) {
      code += ALPHABET[Math.floor(rng() * ALPHABET.length) % ALPHABET.length];
    }
    const folio = `DM-${year}-${code}`;
    if (!taken.has(folio)) return folio;
  }

  return `DM-${year}-${Date.now().toString(36).toUpperCase().slice(-4)}`;
}
