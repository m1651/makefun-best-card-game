// render.js — turns Sigilfall state into DOM: cards with original SVG
// line-art, hero bars, the three lanes, the hand, log and end screen.

import { SIGILS, LANES, RARITIES, ABILITIES } from "./cards.js";
import { effectivePower } from "./engine.js";

const $ = (id) => document.getElementById(id);

// Original geometric line-art for each creature, drawn as inline SVG.
// viewBox 0 0 100 100; strokes inherit the card's sigil colour.
const GLYPHS = {
  flame: '<path d="M50 8 C60 30 78 40 78 62 a28 28 0 1 1 -56 0 C22 42 38 34 42 18 c4 10 9 14 13 16 C52 24 50 15 50 8 Z"/><path d="M50 52 c7 8 12 13 12 21 a12 12 0 1 1 -24 0 c0-8 6-13 12-21Z"/>',
  hound: '<path d="M18 70 L34 44 L52 38 L70 24 L84 30 L74 44 L78 70 L66 70 L62 54 L40 56 L34 70 Z"/><circle cx="72" cy="33" r="3" fill="currentColor"/><path d="M18 70 q-8-14 2-24"/>',
  bow: '<path d="M30 8 Q78 50 30 92"/><path d="M30 8 L30 92"/><path d="M18 50 L84 50"/><path d="M84 50 l-14-8 M84 50 l-14 8"/>',
  helm: '<path d="M26 78 V46 a24 24 0 0 1 48 0 V78"/><path d="M18 78 h64"/><path d="M50 22 V8 M38 14 q12-8 24 0"/><path d="M38 56 h24 M50 56 v16"/>',
  golem: '<rect x="30" y="34" width="40" height="42" rx="7"/><rect x="38" y="14" width="24" height="20" rx="5"/><circle cx="45" cy="24" r="3" fill="currentColor"/><circle cx="56" cy="24" r="3" fill="currentColor"/><path d="M30 46 L14 66 M70 46 L86 66 M40 76 v14 M60 76 v14"/>',
  moth: '<ellipse cx="50" cy="54" rx="7" ry="26"/><path d="M44 40 Q10 12 14 40 Q16 60 44 56"/><path d="M56 40 Q90 12 86 40 Q84 60 56 56"/><path d="M46 30 Q36 12 24 10 M54 30 Q64 12 76 10"/><circle cx="50" cy="26" r="6"/>',
  drop: '<path d="M50 8 C60 30 76 46 76 64 a26 26 0 1 1 -52 0 C24 46 40 30 50 8Z"/><path d="M38 66 a12 12 0 0 0 10 12"/>',
  shield: '<path d="M50 8 L80 18 V48 C80 72 66 86 50 94 C34 86 20 72 20 48 V18 Z"/><path d="M50 22 L66 28 V48 C66 64 58 74 50 79 C42 74 34 64 34 48 V28 Z"/>',
  wave: '<path d="M6 66 Q24 44 42 62 T78 60 T96 54"/><path d="M6 82 Q24 62 42 78 T78 76"/><path d="M64 20 q16 4 14 20 q-10-2-14-10 q-6 8-16 6 q6-14 16-16Z"/><circle cx="70" cy="27" r="2.6" fill="currentColor"/>',
  pearl: '<circle cx="50" cy="56" r="17"/><path d="M18 62 Q50 92 82 62 Q74 34 50 38 Q26 34 18 62Z"/><path d="M42 48 a9 9 0 0 1 7-6"/>',
  bolt: '<path d="M56 6 L24 56 H46 L38 94 L78 40 H54 Z"/>',
  ray: '<path d="M50 26 Q86 30 94 58 Q72 52 60 62 L54 90 L46 62 Q28 52 6 58 Q14 30 50 26Z"/><circle cx="40" cy="44" r="3" fill="currentColor"/><circle cx="60" cy="44" r="3" fill="currentColor"/>',
  wolf: '<path d="M22 84 L30 40 L18 16 L40 30 L62 26 L86 40 L70 54 L74 84 L60 84 L56 64 L38 66 L34 84Z"/><circle cx="64" cy="40" r="3" fill="currentColor"/><path d="M30 40 q-14 16-8 34"/>',
  mushroom: '<path d="M14 46 a36 30 0 0 1 72 0 Z"/><path d="M40 46 h20 l4 36 q-14 6-28 0Z"/><circle cx="36" cy="32" r="5"/><circle cx="60" cy="26" r="4"/><circle cx="68" cy="40" r="3.4"/>',
  viper: '<path d="M24 84 Q70 84 66 60 Q62 38 34 44 Q14 48 24 30 Q32 16 52 18"/><path d="M52 18 l16-6 M52 18 l14 4"/><circle cx="46" cy="24" r="3" fill="currentColor"/><path d="M24 84 h52"/>',
  leaf: '<path d="M82 14 C46 16 20 40 18 82 C60 80 84 52 82 14Z"/><path d="M24 76 Q46 46 76 22"/><path d="M38 58 q12 0 20-6 M50 44 q12-1 18-8"/>',
  tree: '<path d="M50 88 V52"/><path d="M50 60 Q30 52 24 30 M50 54 Q70 46 76 24 M50 48 V16"/><circle cx="24" cy="26" r="13"/><circle cx="76" cy="20" r="13"/><circle cx="50" cy="14" r="12"/><path d="M34 90 q16-7 32 0"/>',
  roots: '<path d="M50 44 V14 M50 30 Q34 24 28 8 M50 26 Q66 20 72 6"/><path d="M50 44 Q50 66 30 82 M50 44 Q52 70 50 90 M50 44 Q50 66 72 80"/><path d="M38 58 q-12 2-18 12 M62 58 q12 2 18 10"/>',
  owl: '<ellipse cx="50" cy="54" rx="27" ry="34"/><circle cx="38" cy="44" r="10"/><circle cx="62" cy="44" r="10"/><circle cx="38" cy="44" r="3.4" fill="currentColor"/><circle cx="62" cy="44" r="3.4" fill="currentColor"/><path d="M44 58 l6 7 6-7 M28 26 l-6-12 M72 26 l6-12"/><path d="M38 88 h24"/>',
  moon: '<path d="M66 10 a38 38 0 1 0 24 62 A30 30 0 0 1 66 10Z"/><path d="M74 22 l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>',
  sphinx: '<circle cx="50" cy="26" r="14"/><path d="M36 22 q-8 22 2 34 M64 22 q8 22-2 34"/><path d="M28 84 q0-26 22-26 q22 0 22 26"/><path d="M16 84 h68 M30 70 h40"/><circle cx="44" cy="25" r="2.4" fill="currentColor"/><circle cx="56" cy="25" r="2.4" fill="currentColor"/>',
  void: '<circle cx="50" cy="50" r="17"/><path d="M14 62 Q50 34 86 62 Q50 80 14 62Z"/><path d="M24 30 l4 10 M76 24 l-2 11 M50 8 v12"/>',
};

export function glyphSvg(card) {
  const paths = GLYPHS[card.glyph] || GLYPHS.void;
  return `<svg viewBox="0 0 100 100" fill="currentColor" fill-opacity="0.16" stroke="currentColor" ` +
    `stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

// One card face. opts can override displayed power/guard for board minions.
export function cardHtml(card, opts = {}) {
  const sigil = SIGILS[card.sigil];
  const rarity = RARITIES[card.rarity];
  const power = opts.power ?? card.power;
  const guard = opts.guard ?? card.guard;
  const ability = card.ability ? ABILITIES[card.ability] : null;
  const classes = ["card", opts.extraClass || ""].join(" ").trim();
  const style =
    `--frame:${rarity.frame};--glow:${rarity.glow};--hue:${sigil.hue};` +
    `--deep:${sigil.deep};--hue-soft:${sigil.hue}44;color:${sigil.hue}`;
  const key = opts.keyIndex != null ? `<div class="hand-key">${opts.keyIndex + 1}</div>` : "";
  const shield = opts.shieldUp ? `<div class="shield-badge" title="Shield up">🛡</div>` : "";
  const ready = opts.readyBadge ? `<div class="ready-badge">READY</div>` : "";
  return `
  <div class="${classes}" style="${style}" ${opts.attrs || ""}>
    ${key}${shield}${ready}
    <div class="card-top">
      <div class="cost-orb" title="Energy cost">${card.cost}</div>
      <div class="card-name" style="color:var(--ink)">${card.name}</div>
      <div class="card-sigil" title="${sigil.name} sigil">${sigil.shape}</div>
    </div>
    <div class="card-art">${glyphSvg(card)}</div>
    <div class="card-kind">${sigil.shape} ${sigil.name} · ${rarity.name}</div>
    <div class="card-text" style="color:#efe9ff">${ability ? `<b>${ability.name}.</b> ${ability.text}` : "A steadfast ally of the Vale."}</div>
    ${opts.showFlavor ? `<div class="card-flavor">“${card.flavor}”</div>` : ""}
    <div class="card-stats">
      <div class="stat-orb power ${power > card.power ? "buffed" : ""}" title="Power">${power}<small>POWER</small></div>
      <div class="stat-orb guard ${guard < card.guard ? "wounded" : ""}" title="Guard">${guard}<small>GUARD</small></div>
    </div>
  </div>`;
}

function energyPips(side) {
  let pips = "";
  for (let i = 0; i < Math.max(side.maxEnergy, 1); i++) {
    pips += `<span class="pip ${i < side.energy ? "full" : ""}"></span>`;
  }
  return `<div class="energy-pips" title="Energy">${pips}</div>
          <span class="energy-label">${side.energy}/${side.maxEnergy} ⚡</span>`;
}

function heroBarHtml(state, who) {
  const side = state[who];
  const isFoe = who === "foe";
  const lifePct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
  const backs = isFoe
    ? `<div class="foe-hand" title="Opponent hand">${"<div class='card-back'>✦</div>".repeat(side.hand.length)}</div>`
    : "";
  return `
    <div class="hero-portrait">${isFoe ? "♞" : "♜"}</div>
    <div>
      <div class="hero-name">${side.name}</div>
      <div class="hero-sub">${isFoe ? "Opponent · " + state.difficulty : "You · keeper of the lantern"}</div>
    </div>
    <div>
      <div class="life-orb"><span class="heart">♥</span>${side.life}</div>
      <div class="life-bar"><div class="life-fill" style="width:${lifePct}%"></div></div>
    </div>
    ${energyPips(side)}
    <div class="hero-spacer"></div>
    ${backs}
    <div class="pile"><b>${side.hand.length}</b>hand</div>
    <div class="pile"><b>${side.deck.length}</b>deck</div>
    <div class="pile"><b>${side.discard.length}</b>discard</div>`;
}

function slotHtml(state, who, laneIndex, ui) {
  const minion = state[who].lanes[laneIndex];
  const sideClass = who === "player" ? "player-slot" : "foe-slot";
  if (!minion) {
    const hint = who === "player" && ui.selected != null ? "＋" : SIGILS[LANES[laneIndex].sigil].shape;
    return `<div class="slot empty ${sideClass}" data-lane="${laneIndex}">${hint}</div>`;
  }
  const power = effectivePower(state, who, laneIndex);
  const triad = state[who].lanes.every(Boolean);
  return `<div class="slot ${sideClass}" data-lane="${laneIndex}">` +
    cardHtml(minion.card, {
      power,
      guard: minion.guard,
      shieldUp: minion.shieldUp,
      readyBadge: minion.ready && state.phase === who && !state.winner,
      extraClass:
        `${minion.justPlayed ? "played" : ""} ${!minion.ready && state.phase === who ? "sleeping" : ""}`,
      attrs: `data-minion="${who}-${laneIndex}" title="${minion.card.name}${triad ? " · Triad +1" : ""}"`,
    }) + `</div>`;
}

// Full board render. ui: { selected, laneFocus, busy }
export function renderGame(state, ui) {
  $("opponent-bar").innerHTML = heroBarHtml(state, "foe");
  $("player-bar").innerHTML = heroBarHtml(state, "player");
  $("opponent-bar").className = `hero-bar opponent ${state.phase === "foe" ? "active" : ""}`;
  $("player-bar").className = `hero-bar player ${state.phase === "player" ? "active" : ""}`;

  $("lanes").innerHTML = LANES.map((lane, i) => {
    const playable = ui.selected != null && state.phase === "player" &&
      !state.player.lanes[i] && !ui.busy;
    return `
    <div class="lane ${playable ? "playable" : ""} ${ui.laneFocus === i && playable ? "lane-focus" : ""}"
         data-sigil="${lane.sigil}" data-lane="${i}" title="${lane.motto}">
      ${slotHtml(state, "foe", i, ui)}
      <div class="lane-mid">${SIGILS[lane.sigil].shape} ${lane.name}</div>
      ${slotHtml(state, "player", i, ui)}
    </div>`;
  }).join("");

  const hand = state.player.hand;
  $("hand").innerHTML = hand.length
    ? hand.map((card, i) => cardHtml(card, {
        keyIndex: i,
        extraClass:
          `${ui.selected === i ? "selected" : ""} ` +
          `${card.cost > state.player.energy || state.phase !== "player" ? "unaffordable" : ""} ` +
          `${ui.dealt ? "dealt" : ""}`,
        attrs: `data-hand="${i}" role="button" aria-label="Play ${card.name}"`,
      })).join("")
    : `<div class="hand-empty">Your hand is empty — end the turn and draw.</div>`;

  $("turn-banner").textContent = state.winner
    ? "The duel is decided"
    : state.phase === "player" ? `Your turn · ${state.turn}` : `${state.foe.name} acts…`;

  const sel = ui.selected != null ? hand[ui.selected] : null;
  $("selected-info").innerHTML = sel
    ? `<b>${sel.name}</b> — ${sel.cost}⚡ · ${sel.power} power / ${sel.guard} guard.<br>` +
      `Click a glowing lane (or ←/→ + Enter). ` +
      (sel.sigil === "star"
        ? `Star ✦ matches <b>every</b> lane for +1 power.`
        : `${SIGILS[sel.sigil].shape} ${SIGILS[sel.sigil].name} lane grants <b>+1 power</b>.`)
    : state.winner
      ? (state.winner === "player" ? "The Vale is yours. Rematch, or return to the title." : "The Archon prevails this time. The lanes await a rematch.")
      : state.phase === "player"
      ? "Select a card in your hand, then click a glowing lane. Fill all three lanes for the <b>Triad +1</b>."
      : "The Archon is choosing… watch which lanes it defends.";

  $("end-turn-btn").disabled = state.phase !== "player" || ui.busy || Boolean(state.winner);
  $("end-turn-btn").textContent = state.winner ? "Duel over ✦"
    : state.phase === "player" ? "End Turn ⏎" : "Opponent's turn…";

  $("battle-log").innerHTML = state.log.slice(-9).map((line) => `<li>${line}</li>`).join("");
  const logEl = $("battle-log");
  logEl.scrollTop = logEl.scrollHeight;

  $("score-strip").innerHTML =
    `Turn <b>${state.turn}</b> · Damage dealt <b>${state.player.damageDealt}</b> · ` +
    `Taken <b>${state.foe.damageDealt}</b><br>Cards played <b>${state.player.cardsPlayed}</b> · ` +
    `Difficulty <b>${state.difficulty}</b>`;
}

export function renderShowcase(cards) {
  const tilts = [-7, -2.5, 2.5, 7];
  const lifts = [10, 0, 0, 10];
  $("showcase").innerHTML = cards.map((card, i) =>
    `<div style="--tilt:${tilts[i]}deg;--lift:${lifts[i]}px">${cardHtml(card, { showFlavor: true })}</div>`
  ).join("");
}

export function renderEnd(state) {
  const won = state.winner === "player";
  const card = document.querySelector(".end-card");
  card.classList.toggle("defeat", !won);
  $("end-emblem").textContent = won ? "✦" : "☾";
  $("end-title").textContent = won ? "VICTORY" : "DEFEAT";
  $("end-flavor").textContent = won
    ? `The three sigils bow to you. ${state.foe.name} yields the Vale.`
    : `Your lantern gutters out… but the lanes remember. Rematch?`;
  $("end-stats").innerHTML = `
    <div class="end-stat"><b>${state.turn}</b><span>Turns</span></div>
    <div class="end-stat"><b>${state.player.damageDealt}</b><span>Damage dealt</span></div>
    <div class="end-stat"><b>${state.player.cardsPlayed}</b><span>Cards played</span></div>
    <div class="end-stat"><b>${Math.max(0, state.player.life)} ♥</b><span>Life left</span></div>`;
  $("end-screen").classList.remove("hidden");
}

// Floating combat numbers and spark bursts over a board element.
export function floatText(anchorEl, text, color) {
  if (!anchorEl) return;
  const layer = $("fx-layer");
  const rect = anchorEl.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "float-num";
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${rect.left + rect.width / 2}px`;
  el.style.top = `${rect.top + rect.height / 2}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function sparkBurst(anchorEl, color, count = 14) {
  if (!anchorEl) return;
  const layer = $("fx-layer");
  const rect = anchorEl.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "spark";
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 46 + Math.random() * 70;
    el.style.background = color;
    el.style.boxShadow = `0 0 10px ${color}`;
    el.style.left = `${rect.left + rect.width / 2}px`;
    el.style.top = `${rect.top + rect.height / 2}px`;
    el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--dy", `${Math.sin(angle) * dist - 24}px`);
    layer.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }
}

export function showBanner(text) {
  const banner = $("banner");
  banner.textContent = text;
  banner.classList.remove("hidden");
  banner.style.animation = "none";
  void banner.offsetWidth; // restart the CSS animation
  banner.style.animation = "";
  setTimeout(() => banner.classList.add("hidden"), 1180);
}

export const minionEl = (who, lane) =>
  document.querySelector(`[data-minion="${who}-${lane}"]`);
export const heroEl = (who) => $(who === "player" ? "player-bar" : "opponent-bar");
