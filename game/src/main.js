// Tidebound Lantern — run state machine and input. Screens: title, tower map,
// combat, card reward, rest, shop, event, victory/defeat. Keyboard + mouse.
import { makeRng, seedFromQuery } from './rng.js';
import { CARDS, STARTER_DECK, rewardPool, shopPrice } from './cards.js';
import { RELICS, POTIONS, EVENTS, randomRelic } from './enemies.js';
import { buildMap, nodeById } from './map.js';
import { startCombat, playCard, endTurn, usePotion, canPlay, logLine, floatText } from './combat.js';
import { renderTopBar, renderScreen, renderMap, renderDeckModal } from './render.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
let g = null;
let audioCtx = null;
function beep(freq, ms = 90, type = 'triangle') {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + ms / 1000);
  } catch { /* sound is decoration only */ }
}
export function newRun(seed) {
  const rng = makeRng(seed);
  g = {
    seed, rng, screen: 'map', hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['tideDraught'],
    map: buildMap(rng), available: [], currentNodeId: null, currentRow: null,
    combat: null, reward: null, shop: null, event: null,
    log: [], floaters: [], playerHitFlash: false, showMap: false, modal: null,
    stats: { floors: 0, kills: 0, cardsTaken: 0 },
  };
  g.available = g.map.rows[0].map((n) => n.id);
  return g;
}
function render() {
  const body = g.showMap
    ? `${renderMap(g)}<div class="skip-row"><button class="bigbtn" data-action="close-map" style="font-size:19px;padding:11px 34px">Back</button></div>`
    : renderScreen(g);
  app.innerHTML = `${renderTopBar(g)}<div id="screen">${body}</div>`;
  modalRoot.innerHTML = g.modal ? renderDeckModal(g, g.modal) : '';
  if (g.combat) g.combat.enemies.forEach((e) => { e.hitFlash = false; });
  g.playerHitFlash = false;
  window.__game = g;
}
function completeRoom() {
  const node = nodeById(g.map, g.currentNodeId);
  if (node) { node.done = true; g.available = node.next; }
  g.combat = null; g.reward = null; g.shop = null; g.event = null;
  g.screen = 'map'; g.showMap = false; g.modal = null;
  g.floaters = [];
}
function fillReward() {
  if (g.screen !== 'reward' || !g.reward || g.reward.cards) return;
  g.reward.cards = rewardPool(g.rng, 3, g.reward.elite);
  if (g.reward.elite) {
    const relic = randomRelic(g.rng, g.relics);
    if (relic) { g.relics.push(relic); g.reward.relic = relic; applyRelicNow(relic); }
  }
  if (g.rng.chance(0.35) && g.potions.length < 3) {
    const potion = g.rng.pick(Object.keys(POTIONS));
    g.potions.push(potion); g.reward.potion = potion;
  }
}
function applyRelicNow(relic) {
  if (relic === 'deepPocket') { g.gold += 120; g.maxHp += 10; g.hp += 10; }
}
function gainRelic(relic) {
  if (relic && !g.relics.includes(relic)) { g.relics.push(relic); applyRelicNow(relic); }
  return relic;
}
function enterNode(nodeId) {
  const node = nodeById(g.map, nodeId);
  if (!node || !g.available.includes(nodeId)) return;
  g.currentNodeId = node.id;
  g.currentRow = node.row;
  g.stats.floors = Math.max(g.stats.floors, node.row + 1);
  g.floaters = []; g.log = [];
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    g.screen = 'combat';
    startCombat(g, node);
    beep(196, 140, 'sawtooth');
  } else if (node.type === 'rest') {
    g.screen = 'rest';
  } else if (node.type === 'shop') {
    g.screen = 'shop';
    g.shop = {
      cards: rewardPool(g.rng, 3, false).map((card) => ({ card, price: shopPrice(card), sold: false })),
      relic: randomRelic(g.rng, g.relics), relicSold: false,
      potion: g.rng.pick(Object.keys(POTIONS)), potionSold: false, removed: false,
    };
  } else {
    g.screen = 'event';
    g.event = g.rng.pick(EVENTS);
  }
}
function applyEventEffect(effect) {
  if (effect.heal) g.hp = Math.min(g.maxHp, g.hp + effect.heal);
  if (effect.maxHp) { g.maxHp += effect.maxHp; g.hp += effect.maxHp; }
  if (effect.gold) g.gold = Math.max(0, g.gold + effect.gold);
  if (effect.selfDamage) g.hp = Math.max(1, g.hp - effect.selfDamage);
  if (effect.relic) gainRelic(randomRelic(g.rng, g.relics));
  if (effect.potion && g.potions.length < 3) g.potions.push(g.rng.pick(Object.keys(POTIONS)));
  if (effect.upgradeRandom) {
    const plain = g.deck.filter((c) => !c.up);
    if (plain.length) g.rng.pick(plain).up = true;
  }
}
function tryPlayCard(uid) {
  const c = g.combat;
  const card = c.hand.find((x) => x.uid === uid);
  if (!card || !canPlay(g, card)) { beep(140, 80, 'square'); return; }
  if (CARDS[card.id].target === 'enemy') {
    c.selectedUid = c.selectedUid === uid ? null : uid;
    beep(520, 60);
    return;
  }
  if (playCard(g, uid, null)) beep(660, 90);
  fillReward();
}
const ACTIONS = {
  'start-run': () => { newRun(seedFromQuery() + Math.floor(Math.random() * 1000)); beep(440, 120); },
  'enter-node': (arg) => enterNode(Number(arg)),
  'play-card': (arg) => tryPlayCard(Number(arg)),
  'target-enemy': (arg) => {
    const c = g.combat;
    if (c && c.selectedUid != null) {
      if (playCard(g, c.selectedUid, c.enemies[Number(arg)])) beep(330, 110, 'sawtooth');
      fillReward();
    }
  },
  'end-turn': () => { endTurn(g); fillReward(); beep(262, 110); },
  'potion': (arg) => { if (usePotion(g, Number(arg))) beep(880, 100); fillReward(); },
  'take-reward': (arg) => {
    const card = g.reward.cards[Number(arg)];
    if (card) { g.deck.push(card); g.stats.cardsTaken += 1; }
    beep(784, 130);
    completeRoom();
  },
  'skip-reward': () => completeRoom(),
  'rest-heal': () => { g.hp = Math.min(g.maxHp, g.hp + Math.round(g.maxHp * 0.3)); beep(587, 140); completeRoom(); },
  'rest-upgrade': () => { g.modal = 'upgrade'; },
  'pick-upgrade': (arg) => { g.deck[Number(arg)].up = true; g.modal = null; beep(988, 140); completeRoom(); },
  'buy-card': (arg) => {
    const item = g.shop.cards[Number(arg)];
    if (item && !item.sold && g.gold >= item.price) {
      g.gold -= item.price; item.sold = true; g.deck.push(item.card); g.stats.cardsTaken += 1; beep(784, 100);
    }
  },
  'buy-relic': () => {
    if (g.shop.relic && !g.shop.relicSold && g.gold >= 160) {
      g.gold -= 160; g.shop.relicSold = true; gainRelic(g.shop.relic); beep(1046, 150);
    }
  },
  'buy-potion': () => {
    const price = POTIONS[g.shop.potion].price;
    if (!g.shop.potionSold && g.gold >= price && g.potions.length < 3) {
      g.gold -= price; g.shop.potionSold = true; g.potions.push(g.shop.potion); beep(880, 100);
    }
  },
  'buy-remove': () => { if (g.gold >= 75 && !g.shop.removed) g.modal = 'remove'; },
  'pick-remove': (arg) => {
    g.deck.splice(Number(arg), 1); g.gold -= 75; g.shop.removed = true; g.modal = null; beep(392, 120);
  },
  'leave-room': () => completeRoom(),
  'event-choice': (arg) => { applyEventEffect(g.event.choices[Number(arg)].effect); beep(587, 120); completeRoom(); },
  'view-deck': () => { g.modal = 'view'; },
  'close-modal': (arg, el, event) => {
    if (el.classList.contains('modal-back') && event.target !== el && g.modal !== 'view') return;
    if (g.modal === 'view' || el.classList.contains('topbtn')) g.modal = null;
  },
  'view-map': () => { if (g.screen !== 'map' && g.screen !== 'title') g.showMap = true; },
  'close-map': () => { g.showMap = false; },
};
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = ACTIONS[el.dataset.action];
  if (!action) return;
  g.floaters = g.screen === 'combat' ? g.floaters : [];
  action(el.dataset.arg, el, event);
  render();
});
document.addEventListener('keydown', (event) => {
  if (!g) return;
  const key = event.key.toLowerCase();
  if (key === 'escape') { g.modal = null; g.showMap = false; if (g.combat) g.combat.selectedUid = null; render(); return; }
  if (key === 'd') { g.modal = g.modal === 'view' ? null : 'view'; render(); return; }
  if (g.screen === 'title' && (key === 'enter' || key === ' ')) { ACTIONS['start-run'](); render(); return; }
  if (g.screen !== 'combat' || g.modal) return;
  if (key === 'e' || key === ' ') { event.preventDefault(); ACTIONS['end-turn'](); render(); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9 && g.combat.hand[n - 1]) { tryPlayCard(g.combat.hand[n - 1].uid); render(); }
});

/* ---------- screenshot staging: real game states, arranged for the camera ---------- */
function stagedDeck(extra) {
  return [...STARTER_DECK, ...extra].map((id) => ({ id, up: false }));
}
function stageCombat({ enemies, hand, hp, gold, relics, potions, energy, block, turn, nodeType, log }) {
  g.screen = 'combat';
  g.hp = hp; g.gold = gold; g.relics = relics; g.potions = potions;
  startCombat(g, { id: -1, type: nodeType, row: nodeType === 'boss' ? 8 : 4 });
  const c = g.combat;
  c.enemies = enemies(c);
  c.hand = hand.map((spec, i) => ({ id: spec.id, up: !!spec.up, uid: 9000 + i }));
  c.drawPile = ['strike', 'guard', 'wickTrim', 'emberDart', 'guard', 'strike']
    .map((id, i) => ({ id, up: false, uid: 8000 + i }));
  c.discardPile = ['guard', 'strike', 'oilFlask'].map((id, i) => ({ id, up: false, uid: 7000 + i }));
  c.energy = energy; c.maxEnergy = Math.max(c.maxEnergy, energy);
  c.playerBlock = block; c.turn = turn;
  g.log = log;
}
function makeEnemy(id, hp, intent, status = {}) {
  const names = { drownedChorister: ['Drowned Chorister', 'chorister', 1], siltEel: ['Silt Eel', 'eel', 1],
    bellWarden: ['The Bell Warden', 'warden', 1.42], tideWisp: ['Tide Wisp', 'wisp', 0.95] };
  const [name, art, scale] = names[id];
  return { id, name, art, scale, hp, maxHp: id === 'bellWarden' ? 128 : hp + 9, block: 0,
    status: { poison: 0, weak: 0, vulnerable: 0, strength: 0, ...status },
    intent, lastMoveKind: null, hitFlash: false };
}
function setupShot(name) {
  newRun(7);
  g.deck = stagedDeck(['emberDart', 'wickTrim', 'tideWall', 'smokeVeil', 'stoke']);
  if (name === 'cover') {
    g.currentRow = 3;
    stageCombat({
      nodeType: 'combat', hp: 54, gold: 137, energy: 3, block: 5, turn: 2,
      relics: ['brassKey', 'stormGlass'], potions: ['emberTonic', 'glassBomb'],
      hand: [{ id: 'strike', up: true }, { id: 'lanternFlare' }, { id: 'oilFlask' },
             { id: 'emberDart' }, { id: 'tideWall' }],
      enemies: () => [
        makeEnemy('drownedChorister', 27, { kind: 'attack', dmg: 9, hits: 1 }, { vulnerable: 2 }),
        makeEnemy('siltEel', 21, { kind: 'attack', dmg: 3, hits: 2 }, { poison: 3 }),
      ],
      log: ['Turn 2 — intents: Chorister attacks 9, Eel strikes 3×2.',
            'Oil Flask left the Chorister Vulnerable (+50% damage).',
            'Your deck: 16 cards. Draw pile 6, discard 3.'],
    });
    g.combat.playerStatus.strength = 1;
  } else if (name === 'map') {
    g.hp = 49; g.gold = 168; g.relics = ['brassKey', 'tideCharm'];
    g.potions = ['emberTonic', 'tideDraught'];
    g.currentRow = 3;
    let node = g.map.rows[0][1];
    for (let step = 0; step < 4 && node; step++) {
      node.done = true; g.currentNodeId = node.id;
      g.available = node.next;
      node = g.map.nodes.find((n) => n.id === node.next[0]);
    }
    g.screen = 'map';
  } else if (name === 'reward') {
    g.hp = 41; g.gold = 203; g.relics = ['brassKey', 'stormGlass', 'ironLantern'];
    g.potions = ['glassBomb']; g.currentRow = 5; g.screen = 'reward';
    g.reward = { gold: 68, elite: true, relic: 'ironLantern', potion: 'glassBomb',
      cards: [{ id: 'drownedChoir', up: false }, { id: 'stoke', up: false }, { id: 'glassStorm', up: false }] };
  } else if (name === 'boss') {
    g.currentRow = 8;
    stageCombat({
      nodeType: 'boss', hp: 38, gold: 264, energy: 4, block: 10, turn: 6,
      relics: ['emberHeart', 'brassKey', 'tideCharm'], potions: ['emberTonic', 'rageOil'],
      hand: [{ id: 'finalToll' }, { id: 'floodgate' }, { id: 'smokeVeil' },
             { id: 'strike', up: true }, { id: 'kindle' }],
      enemies: () => [
        makeEnemy('bellWarden', 96, { kind: 'attack', dmg: 8, hits: 3 }, { strength: 2, vulnerable: 1 }),
        makeEnemy('tideWisp', 18, { kind: 'debuff', poison: 3 }, { poison: 4 }),
      ],
      log: ['FINAL FLOOR — the Warden tolls 10×3 next turn.',
            'It is Vulnerable: your Final Toll hits for 42.',
            'Win here and the run is won. Fall, and the tide wins.'],
    });
    g.combat.playerStatus.strength = 2;
  }
  render();
}

/* ---------- headless self-test (?test=1): plays a real run segment ---------- */
function runSelfTest() {
  const results = [];
  const check = (label, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  try {
    newRun(42);
    check('map has 9 rows ending in boss', g.map.rows.length === 9 && g.map.rows[8][0].type === 'boss');
    check('starter deck 11 cards', g.deck.length === 11);
    enterNode(g.available[0]);
    check('entered combat room', g.screen === 'combat' && g.combat.enemies.length >= 1);
    check('hand of 5, energy 3/3', g.combat.hand.length === 5 && g.combat.energy === 3);
    check('enemy intent shown', !!g.combat.enemies[0].intent);
    check('draw pile holds rest of deck', g.combat.drawPile.length === 6);
    const enemy = g.combat.enemies[0];
    const attack = g.combat.hand.find((c) => CARDS[c.id].type === 'attack' && CARDS[c.id].cost <= g.combat.energy);
    const hpBefore = enemy.hp + enemy.block, energyBefore = g.combat.energy;
    if (attack) {
      const target = CARDS[attack.id].target === 'enemy' ? enemy : null;
      check('played an attack card', playCard(g, attack.uid, target));
      check('energy spent', g.combat.energy < energyBefore);
      check('enemy took damage', enemy.hp + enemy.block < hpBefore || g.screen === 'reward');
    } else check('played an attack card (none drawn)', false);
    if (g.screen === 'combat') {
      const playerHp = g.hp, turn = g.combat.turn;
      endTurn(g);
      check('end turn: enemy acted, new turn dealt', g.combat.turn === turn + 1 && g.combat.hand.length === 5);
      check('player hp/block absorbed intent', g.hp <= playerHp);
      g.combat.enemies.forEach((e) => { e.hp = 1; e.block = 0; });
      g.combat.hand = [{ id: 'lanternFlare', up: false, uid: 424242 }];
      g.combat.energy = 3;
      playCard(g, 424242, null);
      fillReward();
    }
    check('combat won -> reward screen', g.screen === 'reward' && g.reward.cards.length === 3);
    const deckBefore = g.deck.length;
    ACTIONS['take-reward']('0');
    check('reward card added, back on map', g.deck.length === deckBefore + 1 && g.screen === 'map' && g.available.length >= 1);
    // exercise rest / shop / event room entry by forcing node types
    for (const type of ['rest', 'shop', 'event']) {
      const node = g.map.nodes.find((n) => n.id === g.available[0]);
      node.type = type;
      enterNode(node.id);
      check(`${type} room opens`, g.screen === type);
      if (type === 'rest') ACTIONS['rest-heal']();
      else if (type === 'shop') { g.gold = 500; ACTIONS['buy-card']('0'); check('shop purchase adds card', g.deck.length === deckBefore + 2); ACTIONS['leave-room'](); }
      else ACTIONS['event-choice']('2');
      check(`${type} room completes to map`, g.screen === 'map');
    }
    check('gold/hp persistent across rooms', g.gold > 0 && g.hp > 0 && g.hp <= g.maxHp);
  } catch (err) {
    results.push(`FAIL exception: ${err.message}`);
  }
  const passed = results.every((r) => r.startsWith('PASS'));
  const el = document.getElementById('test-results');
  el.hidden = false;
  el.textContent = results.join('\n');
  document.title = passed ? 'TEST-PASS' : 'TEST-FAIL';
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) setupShot(params.get('shot'));
else if (params.get('test')) { newRun(42); runSelfTest(); }
else { newRun(seedFromQuery()); g.screen = 'title'; render(); }
