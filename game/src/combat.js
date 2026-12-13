// Turn-based card combat: energy, hand, draw/discard piles, block, statuses
// (Poison / Weak / Vulnerable / Strength), enemy intents, powers and relics.
import { CARDS, cardFx } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';

let uidCounter = 1;
export function freshStatuses() { return { poison: 0, weak: 0, vulnerable: 0, strength: 0 }; }
export function logLine(g, text) { g.log.unshift(text); g.log = g.log.slice(0, 6); }
export function floatText(g, side, text, kind) { g.floaters.push({ side, text, kind, id: uidCounter++ }); }

export function startCombat(g, node) {
  const ids = encounterFor(g.rng, node.type, node.row);
  const enemies = ids.map((id) => {
    const def = ENEMIES[id];
    const hp = g.rng.int(def.hp[0], def.hp[1]);
    return { id, name: def.name, art: def.art, scale: def.scale, hp, maxHp: hp,
             block: 0, status: freshStatuses(), intent: null, lastMoveKind: null, hitFlash: false };
  });
  g.combat = {
    nodeType: node.type, nodeId: node.id, enemies, turn: 0,
    drawPile: g.rng.shuffle(g.deck.map((c) => ({ ...c, uid: uidCounter++ }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + (g.relics.includes('emberHeart') ? 1 : 0),
    playerBlock: 0, playerStatus: freshStatuses(),
    powers: { perTurnBlock: 0, perTurnStrength: 0, thorns: 0 },
    selectedUid: null, over: false,
  };
  if (g.relics.includes('brassKey')) g.combat.playerStatus.strength += 1;
  if (g.relics.includes('ironLantern')) g.combat.playerBlock += 8;
  if (g.relics.includes('saltBell')) enemies.forEach((e) => { e.status.weak += 1; });
  for (const e of enemies) chooseIntent(g, e);
  logLine(g, node.type === 'boss' ? 'The Bell Warden tolls. End the run — or be ended.'
    : node.type === 'elite' ? `Elite! ${enemies[0].name} bars the stairs.`
    : `${enemies.map((e) => e.name).join(' and ')} rise from the floodwater.`);
  beginPlayerTurn(g);
}
export function chooseIntent(g, enemy) {
  const def = ENEMIES[enemy.id];
  let moves = def.moves;
  if (enemy.lastMoveKind === 'defend') moves = moves.filter((m) => m.kind !== 'defend');
  if (enemy.lastMoveKind === 'buff') moves = moves.filter((m) => m.kind !== 'buff');
  enemy.intent = g.rng.weighted(moves.map((m) => [m, m.weight]));
}
export function drawCards(g, count) {
  const c = g.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = g.rng.shuffle(c.discardPile);
      c.discardPile = [];
      logLine(g, 'Discard pile shuffled into your deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}
export function beginPlayerTurn(g) {
  const c = g.combat;
  c.turn += 1;
  c.playerBlock = c.turn === 1 ? c.playerBlock : 0;
  if (c.powers.perTurnBlock) c.playerBlock += c.powers.perTurnBlock;
  if (c.powers.perTurnStrength) c.playerStatus.strength += c.powers.perTurnStrength;
  if (c.playerStatus.poison > 0) {
    hurtPlayer(g, c.playerStatus.poison, true);
    logLine(g, `Poison burns you for ${c.playerStatus.poison}.`);
    c.playerStatus.poison -= 1;
    if (g.hp <= 0) return;
  }
  c.energy = c.maxEnergy;
  drawCards(g, 5 + (c.turn === 1 && g.relics.includes('stormGlass') ? 1 : 0));
  c.selectedUid = null;
}
export function attackDamage(base, attackerStatus, targetStatus) {
  let dmg = base + attackerStatus.strength;
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetStatus.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
export function hurtEnemy(g, enemy, amount, ignoreBlock) {
  if (enemy.hp <= 0) return 0;
  let dealt = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const blocked = Math.min(enemy.block, dealt);
    enemy.block -= blocked; dealt -= blocked;
    if (blocked) floatText(g, enemy, `⛨ ${blocked}`, 'block');
  }
  enemy.hp = Math.max(0, enemy.hp - dealt);
  enemy.hitFlash = true;
  if (dealt > 0) floatText(g, enemy, `-${dealt}`, 'dmg');
  if (enemy.hp <= 0) logLine(g, `${enemy.name} sinks beneath the water.`);
  return dealt;
}
export function hurtPlayer(g, amount, ignoreBlock) {
  const c = g.combat;
  let dealt = amount;
  if (!ignoreBlock && c && c.playerBlock > 0) {
    const blocked = Math.min(c.playerBlock, dealt);
    c.playerBlock -= blocked; dealt -= blocked;
    if (blocked) floatText(g, 'player', `⛨ ${blocked}`, 'block');
  }
  g.hp = Math.max(0, g.hp - dealt);
  g.playerHitFlash = true;
  if (dealt > 0) floatText(g, 'player', `-${dealt}`, 'hurt');
  return dealt;
}
export function healPlayer(g, amount) {
  const healed = Math.min(g.maxHp - g.hp, amount);
  g.hp += healed;
  if (healed > 0) floatText(g, 'player', `+${healed} HP`, 'heal');
  return healed;
}
function applyToEnemy(g, enemy, fx) {
  if (fx.poison) { enemy.status.poison += fx.poison; floatText(g, enemy, `☠ ${fx.poison}`, 'info'); }
  if (fx.weak) { enemy.status.weak += fx.weak; floatText(g, enemy, `${fx.weak} Weak`, 'info'); }
  if (fx.vulnerable) { enemy.status.vulnerable += fx.vulnerable; floatText(g, enemy, `${fx.vulnerable} Vuln`, 'info'); }
}
export function livingEnemies(g) { return g.combat.enemies.filter((e) => e.hp > 0); }
export function canPlay(g, instance) {
  return g.combat && !g.combat.over && CARDS[instance.id].cost <= g.combat.energy;
}
export function playCard(g, uid, targetEnemy) {
  const c = g.combat;
  const index = c.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return false;
  const instance = c.hand[index];
  const def = CARDS[instance.id];
  if (def.cost > c.energy || c.over) return false;
  if (def.target === 'enemy' && (!targetEnemy || targetEnemy.hp <= 0)) return false;
  const fx = cardFx(instance);
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  c.selectedUid = null;
  logLine(g, `You play ${def.name}${instance.up ? '+' : ''}.`);
  const targets = def.target === 'all' ? livingEnemies(g)
    : def.target === 'enemy' ? [targetEnemy] : [];
  if (fx.dmg) {
    for (const enemy of targets) {
      for (let hit = 0; hit < (fx.hits || 1) && enemy.hp > 0; hit++) {
        hurtEnemy(g, enemy, attackDamage(fx.dmg, c.playerStatus, enemy.status));
      }
    }
  }
  for (const enemy of targets) applyToEnemy(g, enemy, fx);
  if (fx.block) { c.playerBlock += fx.block; floatText(g, 'player', `⛨ +${fx.block}`, 'block'); }
  if (fx.strength) { c.playerStatus.strength += fx.strength; floatText(g, 'player', `▲ +${fx.strength}`, 'info'); }
  if (fx.perTurnBlock) c.powers.perTurnBlock += fx.perTurnBlock;
  if (fx.perTurnStrength) c.powers.perTurnStrength += fx.perTurnStrength;
  if (fx.thorns) c.powers.thorns += fx.thorns;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healPlayer(g, fx.heal);
  if (fx.draw) drawCards(g, fx.draw);
  if (fx.exhaust || def.type === 'power') c.exhaustPile.push(instance);
  else c.discardPile.push(instance);
  checkCombatEnd(g);
  return true;
}
export function usePotion(g, index) {
  const c = g.combat;
  const id = g.potions[index];
  if (!id || !c || c.over) return false;
  g.potions.splice(index, 1);
  if (id === 'emberTonic') { c.energy += 2; floatText(g, 'player', '+2 Energy', 'info'); }
  if (id === 'tideDraught') healPlayer(g, 14);
  if (id === 'rageOil') { c.playerStatus.strength += 2; floatText(g, 'player', '▲ +2', 'info'); }
  if (id === 'glassBomb') livingEnemies(g).forEach((e) => hurtEnemy(g, e, 12));
  logLine(g, 'You drink a potion. The lantern flares.');
  checkCombatEnd(g);
  return true;
}
export function endTurn(g) {
  const c = g.combat;
  if (!c || c.over) return;
  const kept = [];
  for (const card of c.hand) {
    if (cardFx(card).retain) kept.push(card); else c.discardPile.push(card);
  }
  c.hand = kept;
  c.selectedUid = null;
  if (c.playerStatus.weak > 0) c.playerStatus.weak -= 1;
  if (c.playerStatus.vulnerable > 0) c.playerStatus.vulnerable -= 1;
  enemyPhase(g);
  if (g.hp > 0 && !c.over) beginPlayerTurn(g);
}
function enemyPhase(g) {
  const c = g.combat;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || g.hp <= 0) continue;
    enemy.block = 0;
    if (enemy.status.poison > 0) {
      hurtEnemy(g, enemy, enemy.status.poison, true);
      logLine(g, `Poison eats ${enemy.name} for ${enemy.status.poison}.`);
      enemy.status.poison -= 1;
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    enemy.lastMoveKind = move.kind;
    if (move.kind === 'attack') {
      for (let hit = 0; hit < (move.hits || 1) && g.hp > 0; hit++) {
        const dmg = attackDamage(move.dmg, enemy.status, c.playerStatus);
        hurtPlayer(g, dmg);
        logLine(g, `${enemy.name} attacks for ${dmg}.`);
        if (c.powers.thorns && enemy.hp > 0) hurtEnemy(g, enemy, c.powers.thorns);
      }
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      floatText(g, enemy, `⛨ +${move.block}`, 'block');
      logLine(g, `${enemy.name} braces behind ${move.block} Block.`);
    } else if (move.kind === 'buff') {
      enemy.status.strength += move.strength;
      floatText(g, enemy, `▲ +${move.strength}`, 'info');
      logLine(g, `${enemy.name} grows stronger.`);
    } else if (move.kind === 'debuff') {
      if (move.weak) c.playerStatus.weak += move.weak;
      if (move.vulnerable) c.playerStatus.vulnerable += move.vulnerable;
      if (move.poison) c.playerStatus.poison += move.poison;
      floatText(g, 'player', '☠ debuffed', 'info');
      logLine(g, `${enemy.name} fouls your flame.`);
    }
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (enemy.status.vulnerable > 0) enemy.status.vulnerable -= 1;
    if (enemy.hp > 0) chooseIntent(g, enemy);
  }
  checkCombatEnd(g);
}
export function checkCombatEnd(g) {
  const c = g.combat;
  if (!c || c.over) return;
  if (g.hp <= 0) { c.over = true; g.screen = 'defeat'; return; }
  if (livingEnemies(g).length === 0) {
    c.over = true;
    g.stats.kills += c.enemies.length;
    if (g.relics.includes('tideCharm')) healPlayer(g, 6);
    if (c.nodeType === 'boss') { g.screen = 'victory'; return; }
    const base = c.nodeType === 'elite' ? g.rng.int(55, 80) : g.rng.int(18, 34);
    const gold = Math.round(base * (g.relics.includes('gildedHook') ? 1.4 : 1));
    g.gold += gold;
    g.reward = { gold, elite: c.nodeType === 'elite', cards: null, relic: null, potion: null };
    g.screen = 'reward';
  }
}
