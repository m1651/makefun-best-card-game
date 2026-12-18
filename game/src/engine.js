// engine.js — Sigilfall rules: state, turns, combat and the Archon AI.
// The engine never touches the DOM; it returns event lists the renderer
// turns into animation, floating numbers and battle-log lines.

import { buildDeck, sigilMatches } from "./cards.js";

export const HERO_LIFE = 24;
export const MAX_ENERGY = 6;
export const MAX_HAND = 6;
export const LANES_COUNT = 3;

export const DIFFICULTIES = {
  novice: { label: "Novice", foeLife: 22, foeName: "Pell, the Apprentice", noise: 3.2, blunder: 0.35 },
  adept:  { label: "Adept",  foeLife: 26, foeName: "Archon of the Vale",   noise: 0.55, blunder: 0.03 },
  archon: { label: "Archon", foeLife: 30, extraDraw: 1, foeName: "Archon of the Vale",   noise: 0.12, blunder: 0 },
};

let nextUid = 1;

function makeSide(name, life, rng) {
  return {
    name,
    life,
    maxLife: life,
    deck: buildDeck(rng),
    hand: [],
    discard: [],
    lanes: [null, null, null],
    energy: 0,
    maxEnergy: 0,
    fatigue: 0,
    damageDealt: 0,
    cardsPlayed: 0,
  };
}

export function newGame(difficulty = "adept", rng = Math.random) {
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.adept;
  const state = {
    difficulty,
    turn: 1,
    phase: "player", // player | foe | over
    winner: null,
    player: makeSide("You", HERO_LIFE, rng),
    foe: makeSide(diff.foeName, diff.foeLife, rng),
    log: [],
  };
  for (let i = 0; i < 4; i++) {
    drawCard(state, "player", []);
    drawCard(state, "foe", []);
  }
  for (let i = 0; i < (diff.extraDraw || 0); i++) drawCard(state, "foe", []);
  beginTurn(state, "player", []);
  pushLog(state, `The duel begins. ${diff.foeName} watches from across the lanes.`);
  return state;
}

export function pushLog(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

const other = (who) => (who === "player" ? "foe" : "player");

// Draw one card; an empty deck burns the hero for growing fatigue damage.
export function drawCard(state, who, events) {
  const side = state[who];
  if (side.deck.length === 0) {
    side.fatigue += 1;
    hurtHero(state, who, side.fatigue, events, "fatigue");
    pushLog(state, `${side.name} has no cards left — fatigue burns for ${side.fatigue}.`);
    return null;
  }
  const card = side.deck.pop();
  if (side.hand.length >= MAX_HAND) {
    side.discard.push(card);
    pushLog(state, `${side.name}'s hand is full; ${card.name} drifts to the discard.`);
    events.push({ type: "burn", who, card });
    return null;
  }
  side.hand.push(card);
  events.push({ type: "draw", who, card });
  return card;
}

// Start-of-turn: energy grows (to 6) and refills, cards become ready, draw.
export function beginTurn(state, who, events) {
  const side = state[who];
  side.maxEnergy = Math.min(MAX_ENERGY, side.maxEnergy + 1);
  side.energy = side.maxEnergy;
  for (const minion of side.lanes) if (minion) minion.ready = true;
  if (!(who === "player" && state.turn === 1)) drawCard(state, who, events);
}

// Effective power: printed power + lane affinity + Triad bonus.
export function effectivePower(state, who, laneIndex) {
  const side = state[who];
  const minion = side.lanes[laneIndex];
  if (!minion) return 0;
  let power = minion.card.power;
  if (sigilMatches(minion.card, laneIndex)) power += 1;
  if (side.lanes.every(Boolean)) power += 1; // the Triad
  return power;
}

export function canPlay(state, who, handIndex, laneIndex) {
  const side = state[who];
  const card = side.hand[handIndex];
  return Boolean(
    card && state.phase === who && !state.winner &&
    side.lanes[laneIndex] === null && card.cost <= side.energy
  );
}

// Play a hand card into an empty lane; fires Mend / Insight on entry.
export function playCard(state, who, handIndex, laneIndex, events) {
  if (!canPlay(state, who, handIndex, laneIndex)) return false;
  const side = state[who];
  const [card] = side.hand.splice(handIndex, 1);
  side.energy -= card.cost;
  side.cardsPlayed += 1;
  const minion = {
    uid: nextUid++,
    card,
    guard: card.guard,
    shieldUp: card.ability === "shield",
    ready: card.ability === "swift",
    justPlayed: true,
  };
  side.lanes[laneIndex] = minion;
  events.push({ type: "play", who, lane: laneIndex, card });
  const laneName = ["Ember", "Tide", "Thorn"][laneIndex];
  const affinity = sigilMatches(card, laneIndex) ? " Sigil matched: +1 power." : "";
  pushLog(state, `${side.name} played ${card.name} to the ${laneName} lane.${affinity}`);
  if (card.ability === "mend") {
    const healed = Math.min(3, side.maxLife - side.life);
    side.life += healed;
    if (healed > 0) {
      events.push({ type: "heal", who, amount: healed });
      pushLog(state, `${card.name} mends ${side.name} for ${healed}.`);
    }
  }
  if (card.ability === "insight") drawCard(state, who, events);
  return true;
}

function hurtHero(state, who, amount, events, source) {
  const side = state[who];
  side.life -= amount;
  state[other(who)].damageDealt += amount;
  events.push({ type: "heroHit", who, amount, source });
  if (side.life <= 0 && !state.winner) {
    state.winner = other(who);
    state.phase = "over";
    events.push({ type: "gameOver", winner: state.winner });
  }
}

// Wound a minion; honours Shield, Venom and Thorns. Returns damage dealt
// to the minion itself (for Pierce overflow).
function woundMinion(state, defenderWho, laneIndex, amount, attacker, events) {
  const defender = state[defenderWho];
  const minion = defender.lanes[laneIndex];
  if (!minion || amount <= 0) return 0;
  if (minion.shieldUp) {
    minion.shieldUp = false;
    events.push({ type: "shieldBlock", who: defenderWho, lane: laneIndex });
    pushLog(state, `${minion.card.name}'s shield shatters, blocking the wound.`);
    return 0;
  }
  const dealt = Math.min(amount, minion.guard);
  minion.guard -= amount;
  events.push({ type: "minionHit", who: defenderWho, lane: laneIndex, amount });
  const venomKill = attacker && attacker.card.ability === "venom" && minion.guard > 0;
  if (minion.guard <= 0 || venomKill) {
    defender.lanes[laneIndex] = null;
    defender.discard.push(minion.card);
    events.push({ type: "minionDown", who: defenderWho, lane: laneIndex, card: minion.card });
    pushLog(state, venomKill
      ? `Venom fells ${minion.card.name} where it stands.`
      : `${minion.card.name} falls and fades from the lane.`);
  }
  if (minion.card.ability === "thorns" && attacker) {
    const atkSide = state[other(defenderWho)];
    const atkLane = atkSide.lanes.indexOf(attacker);
    if (atkLane >= 0) {
      events.push({ type: "thorns", who: other(defenderWho), lane: atkLane });
      woundMinion(state, other(defenderWho), atkLane, 1, null, events);
    }
  }
  return dealt;
}

// One lane strikes: ready attacker hits the opposing minion or the hero.
function strikeLane(state, who, laneIndex, events) {
  const side = state[who];
  const foeSide = state[other(who)];
  const attacker = side.lanes[laneIndex];
  if (!attacker || !attacker.ready || state.winner) return;
  attacker.ready = false;
  const power = effectivePower(state, who, laneIndex);
  events.push({ type: "strike", who, lane: laneIndex, power });
  const target = foeSide.lanes[laneIndex];
  if (!target) {
    hurtHero(state, other(who), power, events, "strike");
    pushLog(state, `${attacker.card.name} strikes ${foeSide.name} directly for ${power}.`);
    return;
  }
  const dealt = woundMinion(state, other(who), laneIndex, power, attacker, events);
  if (attacker.card.ability === "pierce" && power > dealt && !foeSide.lanes[laneIndex]) {
    const overflow = power - dealt;
    if (overflow > 0 && dealt > 0) {
      hurtHero(state, other(who), overflow, events, "pierce");
      pushLog(state, `Pierce carries ${overflow} through to ${foeSide.name}.`);
    }
  }
}

// End the active side's turn: its ready cards strike, then play passes.
export function endTurn(state, who, events) {
  if (state.phase !== who || state.winner) return;
  for (const minion of state[who].lanes) if (minion) minion.justPlayed = false;
  for (let lane = 0; lane < LANES_COUNT; lane++) strikeLane(state, who, lane, events);
  if (state.winner) return;
  const next = other(who);
  state.phase = next;
  if (next === "player") state.turn += 1;
  beginTurn(state, next, events);
  events.push({ type: "turn", who: next, turn: state.turn });
}

// ---------------------------------------------------------------------
// The Archon AI: greedy one-ply evaluation with difficulty-scaled noise.
// Scores every affordable (card, lane) pair, plays the best, repeats.
// ---------------------------------------------------------------------

function scorePlay(state, handIndex, laneIndex) {
  const foe = state.foe;
  const card = foe.hand[handIndex];
  const opposing = foe.lanes[laneIndex]; // (own lane is empty by construction)
  const target = state.player.lanes[laneIndex];
  let score = card.power * 1.15 + card.guard * 0.8;
  if (sigilMatches(card, laneIndex)) score += 1.6;
  if (card.ability === "swift") score += 1.4;
  if (card.ability === "shield") score += 1.1;
  if (card.ability === "insight") score += 1.3;
  if (card.ability === "mend") score += foe.life <= foe.maxLife - 3 ? 2.0 : 0.3;
  if (card.ability === "thorns") score += 0.9;
  if (card.ability === "venom") score += target && target.guard >= 4 ? 2.6 : 0.8;
  if (card.ability === "pierce") score += 0.7;
  // Blocking a lane that would otherwise hit the Archon next turn.
  if (target && target.ready) {
    const incoming = effectivePower(state, "player", laneIndex);
    score += incoming * 0.75;
    if (card.guard > incoming) score += 1.6; // survives to strike back
    if (incoming >= foe.life) score += 6; // never leave a lethal lane open
  }
  // A blocker whose power kills the opposing card next strike is a trade up.
  if (target && card.power + (sigilMatches(card, laneIndex) ? 1 : 0) >= target.guard) {
    score += 1.5;
  }
  // An open lane means face damage next combat.
  if (!target) score += card.power * 0.65;
  // Spend energy efficiently: prefer plays that leave little unspent.
  const leftover = foe.energy - card.cost;
  if (leftover > 0 && foe.hand.every((c, i) => i === handIndex || c.cost > leftover)) {
    score -= leftover * 0.35;
  }
  // Completing the Triad buffs the whole board.
  const filled = foe.lanes.filter(Boolean).length;
  if (filled === 2) score += 2.2;
  // Lethal awareness: cheap swift into an open lane to finish the player.
  if (!target && card.ability === "swift" &&
      card.power + (sigilMatches(card, laneIndex) ? 1 : 0) >= state.player.life) {
    score += 100;
  }
  void opposing;
  return score;
}

export function aiTakeTurn(state, rng = Math.random) {
  const events = [];
  if (state.phase !== "foe" || state.winner) return events;
  const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.adept;
  // Play cards one at a time, re-scoring after each (energy and lanes move).
  for (let guard = 0; guard < 8; guard++) {
    let best = null;
    for (let h = 0; h < state.foe.hand.length; h++) {
      for (let lane = 0; lane < LANES_COUNT; lane++) {
        if (!canPlay(state, "foe", h, lane)) continue;
        const noise = (rng() - 0.5) * 2 * diff.noise;
        const score = scorePlay(state, h, lane) + noise;
        if (!best || score > best.score) best = { h, lane, score };
      }
    }
    if (!best) break;
    // Novices sometimes simply forget a play.
    if (rng() < diff.blunder && state.foe.energy > 1) break;
    // Hold expensive cards back only if the board is already full-ish and
    // the card would be wasted — otherwise spend the energy.
    if (!playCard(state, "foe", best.h, best.lane, events)) break;
  }
  endTurn(state, "foe", events);
  return events;
}

// A compact, human-readable snapshot (used by tests and the score strip).
export function summarize(state) {
  const side = (s) =>
    `${s.name}: ${s.life}♥ hand ${s.hand.length} deck ${s.deck.length} ` +
    `lanes [${s.lanes.map((m) => (m ? `${m.card.name} ${m.card.power}/${m.guard}` : "—")).join(", ")}]`;
  return `Turn ${state.turn} phase ${state.phase}\n${side(state.player)}\n${side(state.foe)}`;
}
