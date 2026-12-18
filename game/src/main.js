// main.js — Sigilfall game flow: screens, input (mouse + keyboard),
// animated resolution of engine events, and deterministic demo scenes
// used for the entry screenshots (#shot=title|table|win|loss).

import { cardById, seededRng } from "./cards.js";
import {
  newGame, playCard, endTurn, aiTakeTurn, canPlay, pushLog,
} from "./engine.js";
import {
  renderGame, renderShowcase, renderEnd, floatText, sparkBurst,
  showBanner, minionEl, heroEl,
} from "./render.js";
import { sfx, toggleMute, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let state = null;
let difficulty = "adept";
const ui = { selected: null, laneFocus: 1, busy: false, dealt: false };

function refresh() {
  if (state) renderGame(state, ui);
}

function showScreen(name) {
  $("title-screen").classList.toggle("hidden", name !== "title");
  $("game-screen").classList.toggle("hidden", name !== "game");
  if (name !== "game") $("end-screen").classList.add("hidden");
}

// ---------------------------------------------------------------------
// Animated playback of engine events (strikes, hits, heals, deaths).
// State is already resolved; events replay as motion + sound + numbers.
// ---------------------------------------------------------------------

function laneEl(lane) {
  return document.querySelector(`.lane[data-lane="${lane}"]`);
}

async function playEvents(events) {
  for (const ev of events) {
    if (ev.type === "strike") {
      const el = minionEl(ev.who, ev.lane);
      if (el) {
        el.classList.add(ev.who === "player" ? "lunge-up" : "lunge-down");
        sfx.strike();
        await sleep(300);
        el.classList.remove("lunge-up", "lunge-down");
      }
    } else if (ev.type === "minionHit") {
      const el = minionEl(ev.who, ev.lane) || laneEl(ev.lane);
      if (el && el.classList.contains("card")) el.classList.add("struck");
      floatText(el, `-${ev.amount}`, "#ff8fa3");
      sparkBurst(el, "#ffb63c", 10);
      await sleep(320);
    } else if (ev.type === "minionDown") {
      const el = laneEl(ev.lane);
      floatText(el, "✦ falls", "#c9a6ff");
      sparkBurst(el, "#c9a6ff", 18);
      sfx.down();
      await sleep(300);
    } else if (ev.type === "heroHit") {
      const el = heroEl(ev.who);
      el.classList.add("shaken");
      floatText(el, `-${ev.amount} ♥`, "#ff4d6d");
      sparkBurst(el, "#ff4d6d", 16);
      sfx.heroHit();
      await sleep(420);
      el.classList.remove("shaken");
    } else if (ev.type === "shieldBlock") {
      floatText(minionEl(ev.who, ev.lane) || laneEl(ev.lane), "🛡 blocked", "#8fd8ff");
      sfx.shield();
      await sleep(300);
    } else if (ev.type === "heal") {
      floatText(heroEl(ev.who), `+${ev.amount} ♥`, "#5fe08a");
      sfx.heal();
      await sleep(300);
    } else if (ev.type === "play" && ev.who === "foe") {
      sfx.play();
      await sleep(260);
    } else if (ev.type === "gameOver") {
      await sleep(350);
    }
  }
}

async function finishIfOver() {
  if (!state.winner) return false;
  refresh();
  if (state.winner === "player") {
    sfx.win();
    sparkBurst(heroEl("foe"), "#ffb63c", 42);
    showBanner("✦ VICTORY ✦");
  } else {
    sfx.lose();
    showBanner("☾ DEFEAT ☾");
  }
  await sleep(1250);
  renderEnd(state);
  return true;
}

// ---------------------------------------------------------------------
// Turn flow
// ---------------------------------------------------------------------

async function playerEndTurn() {
  if (!state || ui.busy || state.phase !== "player" || state.winner) return;
  ui.busy = true;
  ui.selected = null;
  const events = [];
  endTurn(state, "player", events);
  refresh();
  await playEvents(events);
  if (await finishIfOver()) { ui.busy = false; return; }

  showBanner(`${state.foe.name.split(",")[0]} acts`);
  sfx.turn();
  await sleep(650);
  const aiEvents = aiTakeTurn(state);
  ui.dealt = true;
  refresh();
  await playEvents(aiEvents);
  ui.dealt = false;
  if (await finishIfOver()) { ui.busy = false; return; }

  ui.busy = false;
  refresh();
  showBanner(`Your turn · ${state.turn}`);
  sfx.turn();
}

function tryPlay(laneIndex) {
  if (!state || ui.busy || ui.selected == null) return;
  const events = [];
  if (playCard(state, "player", ui.selected, laneIndex, events)) {
    ui.selected = null;
    sfx.play();
    refresh();
    // Insight / Mend feedback floats after the render settles.
    playEvents(events.filter((e) => e.type === "heal"));
    if (state.winner) finishIfOver();
  } else {
    sfx.denied();
    const card = state.player.hand[ui.selected];
    if (card && card.cost > state.player.energy) {
      $("selected-info").innerHTML =
        `<b>${card.name}</b> costs ${card.cost}⚡ — you have ${state.player.energy}⚡. ` +
        `Energy grows each turn.`;
    } else if (state.player.lanes[laneIndex]) {
      $("selected-info").innerHTML = "That lane is already held. Choose an empty lane.";
    }
  }
}

function selectCard(index) {
  if (!state || ui.busy || state.phase !== "player") return;
  if (index < 0 || index >= state.player.hand.length) return;
  ui.selected = ui.selected === index ? null : index;
  if (ui.selected != null) {
    sfx.select();
    // Focus the first lane this card could actually enter.
    const open = [0, 1, 2].find((lane) => canPlay(state, "player", index, lane));
    if (open != null) ui.laneFocus = open;
  }
  refresh();
}

function startGame() {
  state = newGame(difficulty);
  ui.selected = null;
  ui.busy = false;
  ui.dealt = true;
  showScreen("game");
  refresh();
  ui.dealt = false;
  showBanner("Your turn · 1");
  sfx.turn();
}

// ---------------------------------------------------------------------
// Input wiring
// ---------------------------------------------------------------------

function wireInput() {
  document.querySelectorAll(".diff-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      difficulty = btn.dataset.diff;
      document.querySelectorAll(".diff-btn").forEach((b) =>
        b.classList.toggle("selected", b === btn));
      sfx.select();
    });
  });
  $("start-btn").addEventListener("click", startGame);
  $("rematch-btn").addEventListener("click", () => {
    $("end-screen").classList.add("hidden");
    startGame();
  });
  $("menu-btn").addEventListener("click", () => showScreen("title"));
  $("restart-btn").addEventListener("click", () => {
    if (state) { $("end-screen").classList.add("hidden"); startGame(); }
  });
  $("end-turn-btn").addEventListener("click", playerEndTurn);
  $("help-btn").addEventListener("click", () => $("help-overlay").classList.remove("hidden"));
  $("help-close").addEventListener("click", () => $("help-overlay").classList.add("hidden"));
  $("help-overlay").addEventListener("click", (e) => {
    if (e.target.id === "help-overlay") $("help-overlay").classList.add("hidden");
  });
  $("sound-btn").addEventListener("click", () => {
    $("sound-btn").textContent = toggleMute() ? "♪ Muted" : "♪ Sound on";
  });

  // Delegated clicks: hand cards select, lanes receive the selected card.
  $("game-screen").addEventListener("click", (e) => {
    const handCard = e.target.closest("[data-hand]");
    if (handCard) { selectCard(Number(handCard.dataset.hand)); return; }
    const lane = e.target.closest(".lane");
    if (lane && ui.selected != null) tryPlay(Number(lane.dataset.lane));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { $("help-overlay").classList.add("hidden"); return; }
    if (e.key.toLowerCase() === "h") {
      $("help-overlay").classList.toggle("hidden");
      return;
    }
    if (e.key.toLowerCase() === "m") {
      $("sound-btn").textContent = toggleMute() ? "♪ Muted" : "♪ Sound on";
      return;
    }
    if (!$("title-screen").classList.contains("hidden")) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); startGame(); }
      return;
    }
    if (!state || ui.busy) return;
    if (e.key >= "1" && e.key <= "6") selectCard(Number(e.key) - 1);
    else if (e.key === "ArrowLeft") { ui.laneFocus = Math.max(0, ui.laneFocus - 1); refresh(); }
    else if (e.key === "ArrowRight") { ui.laneFocus = Math.min(2, ui.laneFocus + 1); refresh(); }
    else if (e.key === "Enter" && ui.selected != null) tryPlay(ui.laneFocus);
    else if (e.key === " ") { e.preventDefault(); playerEndTurn(); }
  });
}

// ---------------------------------------------------------------------
// Deterministic demo scenes for screenshots. These build real game
// states through the same structures and renderer as live play.
// ---------------------------------------------------------------------

let demoUid = 9000;
function place(stateRef, who, lane, cardId, { guard = null, ready = true, shieldUp = null } = {}) {
  const card = { ...cardById(cardId) };
  stateRef[who].lanes[lane] = {
    uid: demoUid++,
    card,
    guard: guard ?? card.guard,
    shieldUp: shieldUp ?? card.ability === "shield",
    ready,
    justPlayed: false,
  };
}

function demoTable() {
  const s = newGame("adept", seededRng(20261218));
  s.turn = 6;
  s.phase = "player";
  s.player.life = 17;
  s.player.maxEnergy = 6;
  s.player.energy = 5;
  s.player.damageDealt = 9;
  s.player.cardsPlayed = 7;
  s.foe.life = 14;
  s.foe.maxEnergy = 5;
  s.foe.energy = 0;
  s.foe.damageDealt = 7;
  s.foe.cardsPlayed = 6;
  s.player.hand = ["flare-archer", "moon-oracle", "briar-wolf", "storm-caller", "clockwork-owl"]
    .map((id) => ({ ...cardById(id) }));
  s.foe.hand = ["ash-hound", "frost-warden", "spore-witch", "venom-viper"]
    .map((id) => ({ ...cardById(id) }));
  s.player.deck = s.player.deck.slice(0, 11);
  s.foe.deck = s.foe.deck.slice(0, 12);
  s.player.discard = [{ ...cardById("cinder-imp") }, { ...cardById("mist-sprite") }];
  s.foe.discard = [{ ...cardById("briar-wolf") }];
  place(s, "player", 0, "pyre-knight", { guard: 4 });
  place(s, "player", 2, "thorn-dryad", { guard: 5 });
  place(s, "foe", 0, "ash-hound", { guard: 2 });
  place(s, "foe", 1, "river-serpent", { guard: 3 });
  place(s, "foe", 2, "venom-viper", { guard: 3 });
  s.log = [];
  pushLog(s, "Archon of the Vale played River Serpent to the Tide lane. Sigil matched: +1 power.");
  pushLog(s, "Pyre Knight strikes Ash Hound across the Ember lane.");
  pushLog(s, "Thorn Dryad mends You for 3.");
  pushLog(s, "Your turn — the Tide lane is open. A Swift strike would land directly.");
  return s;
}

function demoScene(name) {
  document.body.classList.add("shot-mode");
  if (name === "title") { showScreen("title"); return; }
  state = demoTable();
  showScreen("game");
  if (name === "table") {
    ui.selected = 0; // Flare Archer selected: lanes glow, info panel explains
    ui.laneFocus = 1;
    refresh();
  } else if (name === "win" || name === "loss") {
    const won = name === "win";
    state.winner = won ? "player" : "foe";
    state.phase = "over";
    state.turn = won ? 9 : 11;
    state.player.life = won ? 9 : 0;
    state.foe.life = won ? 0 : 6;
    state.player.damageDealt = won ? 24 : 18;
    state.player.cardsPlayed = won ? 12 : 13;
    ui.selected = null;
    refresh();
    renderEnd(state);
  }
}

// ---------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------

renderShowcase(["sunmoth", "abyssal-ray", "elder-treant", "void-revenant"]
  .map((id) => ({ ...cardById(id) })));
wireInput();
void isMuted;

const shot = new URLSearchParams(location.search).get("shot") ||
  (location.hash.startsWith("#shot=") ? location.hash.slice(6) : null);
if (shot) demoScene(shot);
else showScreen("title");
