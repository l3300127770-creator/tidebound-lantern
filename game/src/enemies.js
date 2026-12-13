// Enemies of the flooded clocktower, their move lists (intents), relics and potions.
// Move kinds: attack (dmg x hits), defend (block), buff (strength), debuff (weak/vulnerable/poison).
export const ENEMIES = {
  siltEel: { name: 'Silt Eel', hp: [24, 30], art: 'eel', scale: 1,
    moves: [ { kind: 'attack', dmg: 7, hits: 1, weight: 5 },
             { kind: 'attack', dmg: 3, hits: 2, weight: 3 },
             { kind: 'debuff', weak: 1, weight: 2 } ] },
  drownedChorister: { name: 'Drowned Chorister', hp: [30, 38], art: 'chorister', scale: 1,
    moves: [ { kind: 'attack', dmg: 9, hits: 1, weight: 4 },
             { kind: 'defend', block: 9, weight: 2 },
             { kind: 'buff', strength: 2, weight: 2 } ] },
  rustCrab: { name: 'Rust Crab', hp: [34, 42], art: 'crab', scale: 1,
    moves: [ { kind: 'attack', dmg: 8, hits: 1, weight: 4 },
             { kind: 'defend', block: 12, weight: 3 },
             { kind: 'attack', dmg: 5, hits: 2, weight: 2 } ] },
  gloomBat: { name: 'Gloom Bat', hp: [20, 26], art: 'bat', scale: 0.92,
    moves: [ { kind: 'attack', dmg: 5, hits: 2, weight: 5 },
             { kind: 'debuff', vulnerable: 1, weight: 2 },
             { kind: 'attack', dmg: 10, hits: 1, weight: 2 } ] },
  tideWisp: { name: 'Tide Wisp', hp: [26, 33], art: 'wisp', scale: 0.95,
    moves: [ { kind: 'attack', dmg: 8, hits: 1, weight: 4 },
             { kind: 'debuff', poison: 3, weight: 3 },
             { kind: 'buff', strength: 2, weight: 2 } ] },
  gearKnight: { name: 'Gear Knight', hp: [46, 56], art: 'knight', scale: 1.08,
    moves: [ { kind: 'attack', dmg: 12, hits: 1, weight: 4 },
             { kind: 'defend', block: 14, weight: 2 },
             { kind: 'attack', dmg: 7, hits: 2, weight: 3 } ] },
  bellGolem: { name: 'Bell Golem', hp: [68, 80], art: 'golem', scale: 1.18, elite: true,
    moves: [ { kind: 'attack', dmg: 15, hits: 1, weight: 4 },
             { kind: 'attack', dmg: 6, hits: 3, weight: 3 },
             { kind: 'buff', strength: 3, weight: 2 },
             { kind: 'defend', block: 16, weight: 2 } ] },
  widowOfTides: { name: 'Widow of Tides', hp: [60, 72], art: 'widow', scale: 1.12, elite: true,
    moves: [ { kind: 'attack', dmg: 11, hits: 2, weight: 4 },
             { kind: 'debuff', weak: 2, vulnerable: 1, weight: 3 },
             { kind: 'attack', dmg: 18, hits: 1, weight: 3 } ] },
  bellWarden: { name: 'The Bell Warden', hp: [128, 128], art: 'warden', scale: 1.42, boss: true,
    moves: [ { kind: 'attack', dmg: 16, hits: 1, weight: 4 },
             { kind: 'attack', dmg: 8, hits: 3, weight: 3 },
             { kind: 'buff', strength: 3, weight: 2 },
             { kind: 'debuff', weak: 2, weight: 2 },
             { kind: 'defend', block: 20, weight: 2 } ] },
};
const EARLY = ['siltEel', 'gloomBat', 'drownedChorister'];
const LATE = ['rustCrab', 'tideWisp', 'gearKnight', 'drownedChorister', 'siltEel'];
export function encounterFor(rng, nodeType, row) {
  if (nodeType === 'boss') return ['bellWarden', 'tideWisp'];
  if (nodeType === 'elite') return [rng.pick(['bellGolem', 'widowOfTides'])];
  const pool = row <= 2 ? EARLY : LATE;
  const count = row === 0 ? 1 : rng.weighted([[1, 30], [2, 55], [3, 15]]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  return group;
}
export function intentLabel(move, strength) {
  if (move.kind === 'attack') {
    const each = move.dmg + (strength || 0);
    return { icon: '⚔', main: move.hits > 1 ? `${each}×${move.hits}` : `${each}`,
             sub: move.hits > 1 ? `attack ${move.hits} times` : 'attack' };
  }
  if (move.kind === 'defend') return { icon: '⛨', main: `${move.block}`, sub: 'block' };
  if (move.kind === 'buff') return { icon: '▲', main: `+${move.strength}`, sub: 'strength' };
  const parts = [];
  if (move.weak) parts.push(`${move.weak} Weak`);
  if (move.vulnerable) parts.push(`${move.vulnerable} Vuln`);
  if (move.poison) parts.push(`${move.poison} Poison`);
  return { icon: '☠', main: parts.join(' · '), sub: 'debuff' };
}
export const RELICS = {
  brassKey:    { name: 'Brass Key', icon: '⚿', text: 'Start each combat with 1 Strength.' },
  stormGlass:  { name: 'Storm Glass', icon: '◐', text: 'Draw 1 extra card on turn 1.' },
  tideCharm:   { name: 'Tide Charm', icon: '≋', text: 'Heal 6 HP after each combat.' },
  emberHeart:  { name: 'Ember Heart', icon: '♥', text: '+1 Energy every turn.' },
  ironLantern: { name: 'Iron Lantern', icon: '✦', text: 'Start each combat with 8 Block.' },
  gildedHook:  { name: 'Gilded Hook', icon: '⚓', text: 'Gain 40% more gold from combat.' },
  saltBell:    { name: 'Salt Bell', icon: '♪', text: 'Enemies start combat with 1 Weak.' },
  deepPocket:  { name: 'Deep Pocket', icon: '▣', text: 'Gain 120 gold now. +10 max HP.' },
};
export function randomRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
export const POTIONS = {
  emberTonic: { name: 'Ember Tonic', icon: '♨', text: 'Gain 2 Energy.', price: 45 },
  tideDraught:{ name: 'Tide Draught', icon: '≋', text: 'Heal 14 HP.', price: 45 },
  glassBomb:  { name: 'Glass Bomb', icon: '❖', text: 'Deal 12 damage to ALL enemies.', price: 55 },
  rageOil:    { name: 'Rage Oil', icon: '▲', text: 'Gain 2 Strength this combat.', price: 55 },
};
export const EVENTS = [
  { id: 'shrine', title: 'The Drowned Shrine', icon: '✜',
    body: 'A shrine of barnacled stone hums under black water. Coins glint in its offering bowl, and something old watches from the dark.',
    choices: [
      { label: 'Pray at the shrine', detail: 'Heal 18 HP', effect: { heal: 18 } },
      { label: 'Take the offerings', detail: 'Gain 85 gold, lose 6 HP', effect: { gold: 85, selfDamage: 6 } },
      { label: 'Leave quietly', detail: 'Nothing happens', effect: {} } ] },
  { id: 'floodedVault', title: 'Flooded Vault', icon: '▣',
    body: 'A vault door hangs open. Inside: a sealed chest, a rack of potions, and water rising faster than you like.',
    choices: [
      { label: 'Force the chest', detail: 'Gain a random relic, lose 8 HP', effect: { relic: true, selfDamage: 8 } },
      { label: 'Grab a potion', detail: 'Gain a random potion', effect: { potion: true } },
      { label: 'Swim out', detail: 'Gain 30 gold', effect: { gold: 30 } } ] },
  { id: 'oldKeeper', title: 'The Old Keeper', icon: '☼',
    body: 'An old lantern-keeper rows past on a door. “Your flame is crooked, child. Let me true it — or buy my spare oil.”',
    choices: [
      { label: 'Let her true your flame', detail: 'Upgrade a random card in your deck', effect: { upgradeRandom: true } },
      { label: 'Buy her spare oil', detail: 'Pay 40 gold, gain a random potion and heal 8', effect: { gold: -40, potion: true, heal: 8 } },
      { label: 'Row on', detail: 'Nothing happens', effect: {} } ] },
  { id: 'crackedBell', title: 'The Cracked Bell', icon: '♪',
    body: 'A cracked bell tolls by itself, once. The sound shakes something loose in your chest — and in the tower walls.',
    choices: [
      { label: 'Ring it again', detail: 'Gain 2 max HP and heal 10', effect: { maxHp: 2, heal: 10 } },
      { label: 'Pry out the clapper', detail: 'Gain 70 gold', effect: { gold: 70 } },
      { label: 'Cover your ears', detail: 'Lose 4 HP, gain a random potion', effect: { selfDamage: 4, potion: true } } ] },
];
