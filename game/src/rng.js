// Seeded random numbers: one run seed makes the whole tower reproducible,
// which also lets screenshot staging and the self-test replay exact runs.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
    shuffle(list) {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    weighted(entries) { // [[value, weight], ...]
      const total = entries.reduce((s, e) => s + e[1], 0);
      let roll = next() * total;
      for (const [value, weight] of entries) { roll -= weight; if (roll <= 0) return value; }
      return entries[entries.length - 1][0];
    },
  };
}
export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const s = Number(q.get('seed'));
  return Number.isInteger(s) && s > 0 ? s : Math.floor(Math.random() * 900000) + 100000;
}
