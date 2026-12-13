// DOM rendering for every screen: title, tower map, combat, reward, rest,
// shop, event and run-end. main.js owns state and wires the click actions.
import { CARDS, cardText } from './cards.js';
import { RELICS, POTIONS, intentLabel } from './enemies.js';
import { NODE_META } from './map.js';
import { keeperArt, enemyArt } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}
export function cardHtml(instance, opts = {}) {
  const def = CARDS[instance.id];
  const classes = ['card', def.type, `rarity-${def.rarity}`];
  if (opts.big) classes.push('big');
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.sold) classes.push('sold');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : '';
  const tag = opts.action ? 'button' : 'div';
  const price = opts.price != null ? `<span class="price">● ${opts.price}</span>` : '';
  const keywords = [];
  const fx = instance.up && def.upFx ? def.upFx : def.fx;
  if (fx.exhaust) keywords.push('EXHAUST');
  if (fx.retain) keywords.push('RETAIN');
  if (def.target === 'all') keywords.push('ALL ENEMIES');
  return `<${tag} class="${classes.join(' ')}"${style}${action} ${opts.disabled ? 'disabled' : ''}
    aria-label="${esc(def.name)}, cost ${def.cost}: ${esc(cardText(instance))}">
    <span class="cost">${def.cost}</span>${price}
    ${instance.up ? '<span class="up-tag">+</span>' : ''}
    <div class="cname">${esc(def.name)}${instance.up ? '+' : ''}</div>
    <div class="cart">${def.icon}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${esc(cardText(instance))}</div>
    <div class="ckey">${keywords.join(' · ')}</div>
  </${tag}>`;
}
function statusChips(status, powers) {
  const chips = [];
  if (status.strength) chips.push(`<span class="status-chip strength">▲ ${status.strength} Strength</span>`);
  if (status.poison) chips.push(`<span class="status-chip poison">☠ ${status.poison} Poison</span>`);
  if (status.weak) chips.push(`<span class="status-chip weak">▼ ${status.weak} Weak</span>`);
  if (status.vulnerable) chips.push(`<span class="status-chip vulnerable">◎ ${status.vulnerable} Vulnerable</span>`);
  if (powers && powers.perTurnBlock) chips.push(`<span class="status-chip power">⛨ +${powers.perTurnBlock}/turn</span>`);
  if (powers && powers.perTurnStrength) chips.push(`<span class="status-chip power">▲ +${powers.perTurnStrength}/turn</span>`);
  if (powers && powers.thorns) chips.push(`<span class="status-chip power">✵ ${powers.thorns} Thorns</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}
export function renderTopBar(g) {
  const hpPct = Math.max(0, Math.round((g.hp / g.maxHp) * 100));
  const relics = g.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon} ${esc(RELICS[id].name)}</span>`).join('');
  const potions = g.potions.map((id, i) =>
    `<button class="potion-chip" data-action="potion" data-arg="${i}" ${g.screen !== 'combat' ? 'disabled' : ''}
      title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].icon} ${esc(POTIONS[id].name)}</button>`).join('');
  const floor = g.currentRow != null ? `Floor ${g.currentRow + 1} / 9` : 'The flooded clocktower';
  return `<div id="topbar">
    <span class="brand">✦ TIDEBOUND LANTERN</span>
    <span class="stat">♥ ${g.hp}/${g.maxHp}<span class="hpbar"><span class="hpfill" style="display:block;width:${hpPct}%"></span></span></span>
    <span class="stat gold">● ${g.gold} gold</span>
    <span class="stat">${floor}</span>
    <span class="relics">${relics}</span>${potions}
    <span class="spacer"></span>
    <button class="topbtn" data-action="view-deck">▤ Deck (${g.deck.length})</button>
    <button class="topbtn" data-action="view-map" ${g.screen === 'title' ? 'disabled' : ''}>Map</button>
  </div>`;
}
export function renderTitle(g) {
  return `<div class="title-wrap">
    <div class="title-art">✦</div>
    <div class="title-name">TIDEBOUND<br>LANTERN</div>
    <p class="title-tag">You are the last lantern-keeper. Climb the flooded clocktower room by room,
      build a deck from what the water gives up, and silence <b>the Bell Warden</b> at the top —
      or the tide takes your flame.</p>
    <button class="bigbtn" data-action="start-run">Begin the climb</button>
    <div class="howto">
      <div><b>⚔ Combat</b><br>3 Energy a turn, draw 5 cards. Click a card, then click its target. Enemy intents show exactly what hits you next.</div>
      <div><b>▤ Build your deck</b><br>Win rooms to draft 1 of 3 cards, find relics and potions, rest, shop, and purge weak cards.</div>
      <div><b>♛ One road up</b><br>Pick your path on the tower map: elites pay relics, rest sites heal or upgrade. The run ends at the boss.</div>
    </div>
    <p class="screen-sub">Keyboard: 1–9 play cards · E end turn · Esc cancel · D view deck</p>
  </div>`;
}
export function renderMap(g) {
  const nodes = g.map.nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const lines = [];
  for (const node of nodes) {
    for (const nextId of node.next) {
      const target = byId.get(nextId);
      const walked = node.done && (target.done || g.available.includes(nextId));
      lines.push(`<line x1="${node.x * 100}" y1="${node.y * 100}" x2="${target.x * 100}" y2="${target.y * 100}"
        stroke="${walked ? '#ffd76a' : 'rgba(160,220,230,.4)'}" stroke-width="${walked ? 0.7 : 0.45}"
        stroke-dasharray="${walked ? '' : '1.6 1.4'}"/>`);
    }
  }
  const nodeHtml = nodes.map((node) => {
    const meta = NODE_META[node.type];
    const reachable = g.available.includes(node.id) && g.screen === 'map';
    const classes = ['map-node', node.type, node.done ? 'done' : '', reachable ? 'reachable' : ''].join(' ');
    const here = g.currentNodeId === node.id && !node.done;
    return `<button class="${classes}" style="left:${node.x * 100}%;top:${node.y * 100}%"
      ${reachable ? `data-action="enter-node" data-arg="${node.id}"` : 'disabled'}
      aria-label="${meta.label} room, floor ${node.row + 1}">${meta.icon}
      <span class="node-label">${here ? 'YOU · ' : ''}${meta.label.toUpperCase()}</span></button>`;
  }).join('');
  return `<h1 class="screen-title">The Flooded Clocktower</h1>
    <p class="screen-sub">Choose your next room — the road ends at <b>the Bell Warden ♛</b> on floor 9.
      HP ${g.hp}/${g.maxHp} · ● ${g.gold} gold · Deck of ${g.deck.length} cards</p>
    <div class="map-wrap">
      <div class="map-board">
        <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>
        ${nodeHtml}
      </div>
      <div class="map-legend">
        <span>⚔ <b>Combat</b> draft a card</span><span>☠ <b>Elite</b> win a relic</span>
        <span>♨ <b>Rest</b> heal / upgrade</span><span>▣ <b>Shop</b> buy &amp; purge</span>
        <span>✦ <b>Event</b> risk &amp; reward</span><span>♛ <b>Boss</b> ends the run</span>
      </div>
    </div>`;
}
function enemyHtml(g, enemy, index) {
  const c = g.combat;
  const selected = c.selectedUid != null;
  const intent = intentLabel(enemy.intent, enemy.status.strength);
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const size = Math.round(142 * enemy.scale);
  return `<div class="fighter enemy ${selected ? 'targetable' : ''} ${enemy.hitFlash ? 'hit' : ''}"
      data-action="target-enemy" data-arg="${index}" role="button" aria-label="${esc(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} HP, intent ${intent.sub} ${intent.main}">
    <div class="intent ${enemy.intent.kind}">${intent.icon} ${intent.main} <small>${intent.sub}</small></div>
    <div style="position:relative">${enemyArt(enemy.art, size)}
      ${enemy.block > 0 ? `<span class="block-badge">⛨${enemy.block}</span>` : ''}</div>
    <div class="fname">${esc(enemy.name)}</div>
    <div class="fhp"><div class="fhpfill" style="width:${hpPct}%"></div>
      <div class="fhptext">♥ ${enemy.hp} / ${enemy.maxHp}</div></div>
    ${statusChips(enemy.status)}
  </div>`;
}
export function renderCombat(g) {
  const c = g.combat;
  const selectedCard = c.hand.find((card) => card.uid === c.selectedUid);
  const banner = selectedCard
    ? `Choose a target for ${CARDS[selectedCard.id].name} — or press Esc`
    : c.nodeType === 'boss' ? '♛ FINAL FLOOR — silence the Bell Warden!'
    : c.nodeType === 'elite' ? '☠ Elite combat — a relic waits if you win'
    : `Turn ${c.turn} — read the intents, spend your Energy`;
  const handHtml = c.hand.map((card, i) => {
    const def = CARDS[card.id];
    const angle = (i - (c.hand.length - 1) / 2) * 4.5;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 7;
    return cardHtml(card, {
      action: 'play-card', arg: card.uid,
      selected: card.uid === c.selectedUid,
      unplayable: def.cost > c.energy,
      style: `transform:rotate(${angle}deg) translateY(${lift}px);z-index:${10 + i}`,
    });
  }).join('');
  const floaters = g.floaters.map((f) => {
    let left = 16;
    if (f.side !== 'player') {
      const idx = c.enemies.indexOf(f.side);
      left = 62 + idx * 17;
    }
    return `<span class="floater ${f.kind}" style="left:${left}%;top:34%">${esc(f.text)}</span>`;
  }).join('');
  return `<div class="combat-banner">${esc(banner)}</div>
  <div class="combat-stage">
    <div class="combat-log">${g.log.map((line) => `<div>${esc(line)}</div>`).join('')}</div>
    <div class="fighter player ${g.playerHitFlash ? 'hit' : ''}">
      <div style="position:relative">${keeperArt(166)}
        ${c.playerBlock > 0 ? `<span class="block-badge">⛨${c.playerBlock}</span>` : ''}</div>
      <div class="fname">Lantern-Keeper</div>
      <div class="fhp"><div class="fhpfill" style="width:${Math.max(0, Math.round(g.hp / g.maxHp * 100))}%"></div>
        <div class="fhptext">♥ ${g.hp} / ${g.maxHp}</div></div>
      ${statusChips(c.playerStatus, c.powers)}
    </div>
    <div class="enemies-row">${c.enemies.filter((e) => e.hp > 0).map((e) => enemyHtml(g, e, c.enemies.indexOf(e))).join('')}</div>
    ${floaters}
  </div>
  <div class="combat-bottom">
    <div class="energy-orb" aria-label="Energy ${c.energy} of ${c.maxEnergy}">
      <span class="energy-num">${c.energy}/${c.maxEnergy}</span><span class="energy-word">ENERGY</span></div>
    <div class="pile draw-pile"><div class="pile-stack">${c.drawPile.length}</div>
      <div class="pile-label">▤ DRAW PILE</div></div>
    <div class="hand">${handHtml || '<p class="screen-sub">No cards in hand — end your turn.</p>'}</div>
    <div class="pile discard-pile"><div class="pile-stack">${c.discardPile.length}</div>
      <div class="pile-label">DISCARD${c.exhaustPile.length ? ` · ✕${c.exhaustPile.length}` : ''}</div></div>
    <button class="end-turn" data-action="end-turn">End Turn<small>KEY E</small></button>
  </div>`;
}
export function renderReward(g) {
  const r = g.reward;
  const extras = [];
  if (r.relic) extras.push(`<div class="reward-gold">${RELICS[r.relic].icon} Relic gained: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</div>`);
  if (r.potion) extras.push(`<div class="reward-gold">${POTIONS[r.potion].icon} Potion gained: ${esc(POTIONS[r.potion].name)} — ${esc(POTIONS[r.potion].text)}</div>`);
  return `<h1 class="screen-title">${r.elite ? '☠ Elite defeated!' : '⚔ Victory!'}</h1>
    <div class="reward-gold">● +${r.gold} gold &nbsp;·&nbsp; HP ${g.hp}/${g.maxHp} &nbsp;·&nbsp; Deck of ${g.deck.length} cards</div>
    ${extras.join('')}
    <p class="screen-sub">Choose <b>1 card</b> to add to your deck — or skip to keep it lean.</p>
    <div class="choice-row">${r.cards.map((card, i) =>
      cardHtml(card, { big: true, action: 'take-reward', arg: i })).join('')}</div>
    <div class="skip-row"><button class="topbtn" data-action="skip-reward" style="font-size:18px;padding:10px 30px">Skip — take no card</button></div>`;
}
export function renderRest(g) {
  const heal = Math.round(g.maxHp * 0.3);
  return `<h1 class="screen-title">♨ Rest Site</h1>
    <p class="screen-sub">A dry ledge above the flood. Your lantern steadies. HP ${g.hp}/${g.maxHp}</p>
    <div class="choice-row"><div class="panel">
      <h2>Rest, or hone?</h2>
      <p>The tower will not wait long. Choose one:</p>
      <button class="choice-btn" data-action="rest-heal">♨ Rest by the lantern
        <small>Heal ${heal} HP (30% of max)</small></button>
      <button class="choice-btn" data-action="rest-upgrade">✦ Hone a card
        <small>Upgrade one card in your deck permanently (+)</small></button>
    </div></div>`;
}
export function renderShop(g) {
  const s = g.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? cardHtml(item.card, { sold: true, price: item.price })
    : cardHtml(item.card, { action: 'buy-card', arg: i, price: item.price, disabled: g.gold < item.price })).join('');
  return `<h1 class="screen-title">▣ The Drowned Market</h1>
    <p class="screen-sub">“Gold sinks, keeper. Spend it before the water does.” &nbsp;·&nbsp; ● ${g.gold} gold · Deck of ${g.deck.length}</p>
    <div class="shop-grid">
      <div class="shop-cards">${cards}</div>
      <div class="shop-side">
        ${s.relic ? `<button class="shop-item" data-action="buy-relic" ${g.gold < 160 || s.relicSold ? 'disabled' : ''}>
          ${RELICS[s.relic].icon} ${esc(RELICS[s.relic].name)}<br><small>${esc(RELICS[s.relic].text)}</small><br>
          <span class="price">${s.relicSold ? 'SOLD' : '● 160'}</span></button>` : ''}
        ${s.potion ? `<button class="shop-item" data-action="buy-potion" ${g.gold < POTIONS[s.potion].price || s.potionSold ? 'disabled' : ''}>
          ${POTIONS[s.potion].icon} ${esc(POTIONS[s.potion].name)}<br><small>${esc(POTIONS[s.potion].text)}</small><br>
          <span class="price">${s.potionSold ? 'SOLD' : `● ${POTIONS[s.potion].price}`}</span></button>` : ''}
        <button class="shop-item" data-action="buy-remove" ${g.gold < 75 || s.removed ? 'disabled' : ''}>
          ✕ Purge a card<br><small>Remove one card from your deck forever</small><br>
          <span class="price">${s.removed ? 'DONE' : '● 75'}</span></button>
      </div>
      <button class="bigbtn" data-action="leave-room" style="font-size:20px;padding:12px 36px">Leave the market →</button>
    </div>`;
}
export function renderEvent(g) {
  const ev = g.event;
  return `<h1 class="screen-title">${ev.icon} ${esc(ev.title)}</h1>
    <p class="screen-sub">Floor ${g.currentRow + 1} of the flooded clocktower · HP ${g.hp}/${g.maxHp} · ● ${g.gold} gold</p>
    <div class="choice-row"><div class="panel">
      <p>${esc(ev.body)}</p>
      ${ev.choices.map((choice, i) => `<button class="choice-btn" data-action="event-choice" data-arg="${i}"
        ${choice.effect.gold < 0 && g.gold < -choice.effect.gold ? 'disabled' : ''}>
        ${esc(choice.label)}<small>${esc(choice.detail)}</small></button>`).join('')}
    </div></div>`;
}
export function renderEnd(g, won) {
  const s = g.stats;
  return `<div class="end-wrap">
    <div class="end-icon">${won ? '♛' : '☠'}</div>
    <div class="end-title ${won ? '' : 'lose'}">${won ? 'THE BELL IS SILENT' : 'THE TIDE TAKES YOU'}</div>
    <p class="title-tag">${won
      ? 'The Bell Warden cracks, tolls once, and sinks. Dawn finds your lantern still burning above the water.'
      : 'Your flame gutters out on the flooded stairs. But every keeper climbs again — with a new deck.'}</p>
    <div class="end-stats">
      <div><b>${s.floors}</b>floors climbed</div>
      <div><b>${s.kills}</b>creatures sunk</div>
      <div><b>${g.deck.length}</b>cards in deck</div>
      <div><b>${g.relics.length}</b>relics held</div>
      <div><b>● ${g.gold}</b>gold</div>
      <div><b>${won ? `${g.hp}/${g.maxHp}` : '0'}</b>HP remaining</div>
    </div>
    <button class="bigbtn" data-action="start-run">Climb again — new run</button>
  </div>`;
}
export function renderDeckModal(g, mode) {
  const title = mode === 'upgrade' ? '✦ Choose a card to upgrade (+)'
    : mode === 'remove' ? '✕ Choose a card to purge forever'
    : `▤ Your deck — ${g.deck.length} cards`;
  const sub = mode === 'view' ? 'This is the deck you draw your hand from each combat. Click outside or press Esc to close.'
    : 'Click a card to choose it. This cannot be undone.';
  const cards = g.deck.map((card, i) => mode === 'view'
    ? cardHtml(card)
    : cardHtml(card, { action: mode === 'upgrade' ? 'pick-upgrade' : 'pick-remove', arg: i,
        disabled: mode === 'upgrade' && card.up })).join('');
  return `<div class="modal-back" data-action="close-modal">
    <h2>${title}</h2><p class="screen-sub">${sub}</p>
    <div class="deck-grid">${cards}</div>
    ${mode === 'view' ? '<button class="topbtn" data-action="close-modal" style="font-size:17px;padding:9px 28px">Close deck</button>' : ''}
  </div>`;
}
export function renderScreen(g) {
  switch (g.screen) {
    case 'title': return renderTitle(g);
    case 'map': return renderMap(g);
    case 'combat': return renderCombat(g);
    case 'reward': return renderReward(g);
    case 'rest': return renderRest(g);
    case 'shop': return renderShop(g);
    case 'event': return renderEvent(g);
    case 'victory': return renderEnd(g, true);
    case 'defeat': return renderEnd(g, false);
    default: return renderTitle(g);
  }
}
