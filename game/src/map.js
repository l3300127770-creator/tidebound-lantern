// Branching tower map: 8 floors of rooms, then the Bell Warden at the top.
// Every node links to 1-2 rooms on the floor above; the run ends at the boss.
export const NODE_META = {
  combat: { icon: '⚔', label: 'Combat' },
  elite:  { icon: '☠', label: 'Elite' },
  rest:   { icon: '♨', label: 'Rest' },
  shop:   { icon: '▣', label: 'Shop' },
  event:  { icon: '✦', label: 'Event' },
  boss:   { icon: '♛', label: 'BOSS' },
};
function nodeTypeFor(rng, row) {
  if (row === 0) return 'combat';
  if (row === 7) return rng.weighted([['rest', 55], ['shop', 25], ['combat', 20]]);
  if (row === 3 || row === 5) return rng.weighted([['combat', 38], ['elite', 22], ['rest', 16], ['shop', 12], ['event', 12]]);
  if (row < 3) return rng.weighted([['combat', 58], ['event', 24], ['shop', 18]]);
  return rng.weighted([['combat', 46], ['elite', 16], ['event', 16], ['rest', 12], ['shop', 10]]);
}
export function buildMap(rng) {
  const rows = [];
  let id = 0;
  for (let row = 0; row < 8; row++) {
    const count = row === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({ id: id++, row, col, type: nodeTypeFor(rng, row),
                   x: (col + 0.5) / count + rng.int(-4, 4) / 100,
                   y: 1 - (row + 0.55) / 9.4, next: [], done: false });
    }
    rows.push(nodes);
  }
  const boss = { id: id++, row: 8, col: 0, type: 'boss', x: 0.5, y: 1 - 8.62 / 9.4, next: [], done: false };
  rows.push([boss]);
  for (let row = 0; row < 8; row++) {
    const here = rows[row], above = rows[row + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of above) { // every room above must be reachable
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  // Guarantee the road offers a rest and a shop before the top.
  const flat = rows.flat();
  if (!flat.some((n) => n.type === 'rest' && n.row >= 3 && n.row <= 6)) rows[4][0].type = 'rest';
  if (!flat.some((n) => n.type === 'shop')) rows[2][rows[2].length - 1].type = 'shop';
  return { rows, nodes: flat, bossId: boss.id };
}
export function nodeById(map, id) { return map.nodes.find((n) => n.id === id); }
