// The lantern-keeper's card pool. fx fields are read by combat.js playCard():
// dmg/hits, block, draw, energy, poison, weak, vulnerable, strength, heal,
// thorns, perTurnBlock, perTurnStrength, exhaust, retain, selfDamage.
export const CARDS = {
  strike:      { name: 'Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: '⚔',
                 text: 'Deal 6 damage.', fx: { dmg: 6 }, upText: 'Deal 9 damage.', upFx: { dmg: 9 } },
  guard:       { name: 'Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: '⛨',
                 text: 'Gain 5 Block.', fx: { block: 5 }, upText: 'Gain 8 Block.', upFx: { block: 8 } },
  lanternFlare:{ name: 'Lantern Flare', cost: 2, type: 'attack', rarity: 'starter', target: 'all', icon: '✦',
                 text: 'Deal 7 damage to ALL enemies.', fx: { dmg: 7 }, upText: 'Deal 10 damage to ALL enemies.', upFx: { dmg: 10 } },
  oilFlask:    { name: 'Oil Flask', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy', icon: '◍',
                 text: 'Apply 2 Vulnerable. Draw 1 card.', fx: { vulnerable: 2, draw: 1 },
                 upText: 'Apply 3 Vulnerable. Draw 1 card.', upFx: { vulnerable: 3, draw: 1 } },
  wickTrim:    { name: 'Wick Trim', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '✂',
                 text: 'Draw 2 cards. Exhaust.', fx: { draw: 2, exhaust: true },
                 upText: 'Draw 3 cards. Exhaust.', upFx: { draw: 3, exhaust: true } },
  emberDart:   { name: 'Ember Dart', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '➶',
                 text: 'Deal 4 damage. Apply 3 Poison.', fx: { dmg: 4, poison: 3 },
                 upText: 'Deal 6 damage. Apply 5 Poison.', upFx: { dmg: 6, poison: 5 } },
  tideWall:    { name: 'Tide Wall', cost: 2, type: 'skill', rarity: 'common', target: 'self', icon: '≋',
                 text: 'Gain 12 Block.', fx: { block: 12 }, upText: 'Gain 16 Block.', upFx: { block: 16 } },
  doubleTap:   { name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '✧',
                 text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
                 upText: 'Deal 6 damage twice.', upFx: { dmg: 6, hits: 2 } },
  smokeVeil:   { name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', target: 'all', icon: '☁',
                 text: 'Apply 2 Weak to ALL enemies. Gain 4 Block.', fx: { weak: 2, block: 4 },
                 upText: 'Apply 3 Weak to ALL enemies. Gain 6 Block.', upFx: { weak: 3, block: 6 } },
  kindle:      { name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '♨',
                 text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true },
                 upText: 'Gain 2 Energy. Exhaust.', upFx: { energy: 2, exhaust: true } },
  heavyBell:   { name: 'Heavy Bell', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: '♪',
                 text: 'Deal 14 damage.', fx: { dmg: 14 }, upText: 'Deal 19 damage.', upFx: { dmg: 19 } },
  saltWard:    { name: 'Salt Ward', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '✜',
                 text: 'Gain 7 Block. Retain.', fx: { block: 7, retain: true },
                 upText: 'Gain 10 Block. Retain.', upFx: { block: 10, retain: true } },
  riptide:     { name: 'Riptide', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '↯',
                 text: 'Deal 5 damage. Draw 1 card.', fx: { dmg: 5, draw: 1 },
                 upText: 'Deal 8 damage. Draw 1 card.', upFx: { dmg: 8, draw: 1 } },
  venomOil:    { name: 'Venom Oil', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: '☠',
                 text: 'Apply 6 Poison.', fx: { poison: 6 }, upText: 'Apply 9 Poison.', upFx: { poison: 9 } },
  stoke:       { name: 'Stoke the Flame', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: '♜',
                 text: 'Gain 2 Strength.', fx: { strength: 2 }, upText: 'Gain 3 Strength.', upFx: { strength: 3 } },
  barnacleMail:{ name: 'Barnacle Mail', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: '⬢',
                 text: 'At the start of your turn, gain 4 Block.', fx: { perTurnBlock: 4 },
                 upText: 'At the start of your turn, gain 6 Block.', upFx: { perTurnBlock: 6 } },
  glassStorm:  { name: 'Glass Storm', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: '❖',
                 text: 'Deal 5 damage to ALL enemies 2 times.', fx: { dmg: 5, hits: 2 },
                 upText: 'Deal 7 damage to ALL enemies 2 times.', upFx: { dmg: 7, hits: 2 } },
  secondWind:  { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '❀',
                 text: 'Heal 6 HP. Draw 1 card. Exhaust.', fx: { heal: 6, draw: 1, exhaust: true },
                 upText: 'Heal 10 HP. Draw 1 card. Exhaust.', upFx: { heal: 10, draw: 1, exhaust: true } },
  undertow:    { name: 'Undertow', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '⌇',
                 text: 'Deal 9 damage. Apply 2 Weak and 2 Vulnerable.', fx: { dmg: 9, weak: 2, vulnerable: 2 },
                 upText: 'Deal 12 damage. Apply 3 Weak and 3 Vulnerable.', upFx: { dmg: 12, weak: 3, vulnerable: 3 } },
  brightHeart: { name: 'Bright Heart', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: '♥',
                 text: 'Gain 1 Energy. Draw 1 card. Retain.', fx: { energy: 1, draw: 1, retain: true },
                 upText: 'Gain 1 Energy. Draw 2 cards. Retain.', upFx: { energy: 1, draw: 2, retain: true } },
  drownedChoir:{ name: 'Drowned Choir', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: '♫',
                 text: 'Deal 13 damage to ALL enemies. Apply 2 Vulnerable to ALL.', fx: { dmg: 13, vulnerable: 2 },
                 upText: 'Deal 17 damage to ALL enemies. Apply 3 Vulnerable to ALL.', upFx: { dmg: 17, vulnerable: 3 } },
  everburning: { name: 'Everburning Wick', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '♛',
                 text: 'At the start of your turn, gain 1 Strength.', fx: { perTurnStrength: 1 },
                 upText: 'At the start of your turn, gain 1 Strength and 3 Block.', upFx: { perTurnStrength: 1, perTurnBlock: 3 } },
  finalToll:   { name: 'Final Toll', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: '♩',
                 text: 'Deal 26 damage. Exhaust.', fx: { dmg: 26, exhaust: true },
                 upText: 'Deal 34 damage. Exhaust.', upFx: { dmg: 34, exhaust: true } },
  thornLantern:{ name: 'Thorn Lantern', cost: 1, type: 'power', rarity: 'rare', target: 'self', icon: '✵',
                 text: 'Whenever you are attacked, deal 4 damage back.', fx: { thorns: 4 },
                 upText: 'Whenever you are attacked, deal 6 damage back.', upFx: { thorns: 6 } },
  floodgate:   { name: 'Floodgate', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: '⛓',
                 text: 'Gain 10 Block. Gain 1 Energy. Draw 2 cards.', fx: { block: 10, energy: 1, draw: 2 },
                 upText: 'Gain 14 Block. Gain 1 Energy. Draw 2 cards.', upFx: { block: 14, energy: 1, draw: 2 } },
};
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard', 'lanternFlare', 'oilFlask'];
export function cardDef(instance) { return CARDS[instance.id]; }
export function cardFx(instance) {
  const def = CARDS[instance.id];
  return instance.up && def.upFx ? def.upFx : def.fx;
}
export function cardText(instance) {
  const def = CARDS[instance.id];
  return instance.up && def.upText ? def.upText : def.text;
}
export function rewardPool(rng, count, elite) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rng.weighted(elite ? [['common', 35], ['uncommon', 45], ['rare', 20]]
                                       : [['common', 60], ['uncommon', 32], ['rare', 8]]);
    const inRarity = ids.filter((id) => CARDS[id].rarity === rarity && !chosen.includes(id));
    if (inRarity.length) chosen.push(rng.pick(inRarity));
  }
  return chosen.map((id) => ({ id, up: false }));
}
export function shopPrice(card) {
  const rarity = CARDS[card.id].rarity;
  return rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
}
