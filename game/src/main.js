// EMBERVALE — Shards of the Sunken Crown.
// An original open-world adventure: cross one big vale on foot or by
// horse, recover five Sun Shards from its landmarks, light the altar.

import { WORLD, VILLAGE, SPAWN, LANDMARKS, NPCS, ENEMY_SPAWNS, ENEMY_TYPES, QUEST_STAGES } from "./config.js";
import { buildWorld, collide, biomeAt } from "./world.js";
import { drawScene, drawDayNight, drawMinimap, drawFullMap } from "./render.js";
import { newQuestState, shardCount, questTarget, talkTo } from "./quests.js";
import { initAudio, sfx, toggleMute } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const minimap = document.getElementById("minimap");
const mmCtx = minimap.getContext("2d");
const $ = (id) => document.getElementById(id);

let vw = 0, vh = 0, dpr = 1;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  vw = window.innerWidth; vh = window.innerHeight;
  canvas.width = vw * dpr; canvas.height = vh * dpr;
  canvas.style.width = vw + "px"; canvas.style.height = vh + "px";
}
window.addEventListener("resize", resize);
resize();

// ---------------- state ----------------
const world = buildWorld();
const quest = newQuestState();
const player = {
  x: SPAWN.x, y: SPAWN.y, vx: 0, vy: 0, r: 20, dir: 1,
  hp: 6, maxHp: 6, stamina: 100, walkPhase: 0, moving: false,
  swingT: 0, swingCd: 0, hurtT: 0, riding: null, speedNow: 0,
};
const npcs = NPCS.map((n) => ({ ...n }));
const horses = [
  { name: "Bramble", x: VILLAGE.x - 270, y: VILLAGE.y + 380, dir: 1, moving: false, legPhase: 0, ridden: false, home: true },
  { name: "Dune", x: 4320, y: 2020, dir: -1, moving: false, legPhase: 0, ridden: false },
];
const enemies = ENEMY_SPAWNS.map(([kind, x, y]) => {
  const t = ENEMY_TYPES[kind];
  return {
    kind, x, y, homeX: x, homeY: y, vx: 0, vy: 0, r: t.r,
    hp: t.hp, maxHp: t.hp, speed: t.speed, dmg: t.dmg, name: t.name,
    dir: 1, phase: Math.random() * 6.28, moving: false, flash: 0,
    atkCd: 0, dead: false, respawnT: 0, wanderA: Math.random() * 6.28,
  };
});
const state = {
  cam: { x: SPAWN.x - vw / 2, y: SPAWN.y - vh / 2 },
  world, player, npcs, enemies, horses, quest,
  particles: [], floaters: [], target: null,
};
let mode = "title"; // title | play | dialog | map | pause | win
let hour = 9.2, day = 1, elapsed = 0, gallopT = 0, bannerT = 0, currentPlace = "";
let dialog = null; // { lines, i, onDone, name }
const keys = {};
let mouse = { x: 0, y: 0 };

// ---------------- helpers ----------------
function toast(text, ms = 3200) {
  const el = $("toast");
  el.textContent = text;
  el.style.opacity = "1";
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.style.opacity = "0"; }, ms);
}
function banner(name, sub) {
  $("bannerName").textContent = name.toUpperCase();
  $("bannerSub").textContent = sub;
  $("banner").style.opacity = "1";
  bannerT = 3.4;
}
function burst(x, y, color, n = 14, speed = 160) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
      r: 2.5 + Math.random() * 4, color, life: 0.7, maxLife: 0.7,
    });
  }
}
function floater(x, y, text, color = "#ffe9b0") {
  state.floaters.push({ x, y, text, color, life: 1.5, maxLife: 1.5 });
}

const game = {
  toast,
  advanceQuest(stage) {
    quest.stage = stage;
    sfx.quest();
    updateQuestHud();
    toast(`◆ ${QUEST_STAGES[stage].title}`);
  },
  rewardSana() {
    player.maxHp = Math.min(10, player.maxHp + 2);
    player.hp = player.maxHp;
    sfx.heart();
    burst(player.x, player.y - 30, "#ff8fb8", 26, 200);
    toast("Sana's tonic: +2 hearts, fully healed! ♥");
    updateHud();
  },
};

function updateHud() {
  let hearts = "";
  for (let i = 0; i < player.maxHp; i++) hearts += i < player.hp ? "♥" : "♡";
  $("hearts").textContent = hearts;
  $("hearts").style.color = player.hp <= 2 ? "#ff6b6b" : "#ff8fa3";
  $("stam").style.width = `${Math.max(0, player.stamina)}%`;
  $("purse").textContent =
    `🪙 ${quest.coins}   ◆ ${shardCount(quest)}/5 shards   🌸 ${quest.petals}/6`;
}
function updateQuestHud() {
  const s = QUEST_STAGES[quest.stage];
  $("questTitle").textContent = s.title;
  $("questText").textContent = s.text +
    (quest.stage === 1 ? ` (${shardCount(quest)}/5 recovered)` : "");
}
function fmtClock() {
  const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
  const icon = hour >= 6 && hour < 18 ? "●" : "☾";
  return `${icon} Day ${day} · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// ---------------- interaction ----------------
function nearestInteractable() {
  if (player.riding) return { kind: "dismount", label: "dismount" };
  for (const n of npcs) {
    if (Math.hypot(n.x - player.x, n.y - player.y) < 86)
      return { kind: "npc", npc: n, label: `talk to ${n.name}` };
  }
  for (const lm of LANDMARKS) {
    if (lm.shard && !quest.shards[lm.id] &&
        Math.hypot(lm.x - player.x, lm.y + 128 - player.y) < 92)
      return { kind: "shard", lm, label: `take the Sun Shard of ${lm.name}` };
  }
  if (quest.stage === 3) {
    const altar = LANDMARKS.find((l) => l.kind === "altar");
    if (Math.hypot(altar.x - player.x, altar.y + 60 - player.y) < 130)
      return { kind: "altar", label: "set the five shards in the Crown Altar" };
  }
  for (const h of horses) {
    if (!h.ridden && Math.hypot(h.x - player.x, h.y - player.y) < 96)
      return { kind: "horse", horse: h, label: `ride ${h.name}` };
  }
  return null;
}

function interact() {
  const it = nearestInteractable();
  if (!it) return;
  initAudio();
  if (it.kind === "npc") {
    const res = talkTo(quest, it.npc, game);
    dialog = { lines: res.lines, i: 0, onDone: res.onDone, name: it.npc.name };
    mode = "dialog";
    showDialogLine();
  } else if (it.kind === "shard") {
    quest.shards[it.lm.id] = true;
    sfx.shard();
    burst(it.lm.x, it.lm.y + 90, "#ffd93d", 42, 260);
    floater(player.x, player.y - 80, `◆ Sun Shard ${shardCount(quest)}/5`, "#ffd93d");
    banner("Sun Shard recovered", `${shardCount(quest)} of 5 — ${it.lm.name}`);
    if (shardCount(quest) >= 5 && quest.stage === 1) game.advanceQuest(2);
    updateHud(); updateQuestHud();
  } else if (it.kind === "horse") {
    player.riding = it.horse;
    it.horse.ridden = true;
    toast(`Riding ${it.horse.name} — Shift to gallop, E to dismount`);
    sfx.quest();
  } else if (it.kind === "dismount") {
    const h = player.riding;
    h.ridden = false; h.moving = false;
    player.riding = null;
    player.x = h.x + 46 * h.dir; player.y = h.y + 26;
  } else if (it.kind === "altar") {
    quest.stage = 4;
    sfx.win();
    burst(player.x, player.y - 90, "#ffd93d", 90, 340);
    burst(player.x, player.y - 90, "#fff3b0", 60, 240);
    updateQuestHud();
    const mins = Math.floor(elapsed / 60), secs = Math.floor(elapsed % 60);
    $("winStats").innerHTML =
      `◆ 5/5 Sun Shards &nbsp;·&nbsp; 🪙 ${quest.coins} coins &nbsp;·&nbsp; 🌸 ${quest.petals}/6 moonpetals<br>` +
      `⚔ ${quest.kills} guardians bested &nbsp;·&nbsp; 🗺 ${Object.keys(quest.discovered).length} places discovered &nbsp;·&nbsp; ⏱ ${mins}:${String(secs).padStart(2, "0")}`;
    setTimeout(() => { mode = "win"; $("win").classList.remove("hidden"); }, 1400);
    mode = "play";
  }
}

function showDialogLine() {
  $("dialogName").textContent = dialog.name;
  $("dialogText").textContent = dialog.lines[dialog.i];
  $("dialogNext").textContent =
    dialog.i < dialog.lines.length - 1 ? "E / Click ▸" : "E / Click — close ✕";
  $("dialog").classList.remove("hidden");
  sfx.talk();
}
function advanceDialog() {
  if (!dialog) return;
  dialog.i++;
  if (dialog.i >= dialog.lines.length) {
    const done = dialog.onDone;
    dialog = null;
    $("dialog").classList.add("hidden");
    mode = "play";
    if (done) done();
  } else showDialogLine();
}

// ---------------- combat ----------------
function swingSword() {
  if (mode !== "play" || player.swingCd > 0 || player.riding) return;
  initAudio();
  player.swingT = 1;
  player.swingCd = 0.38;
  sfx.swing();
  const reach = 96;
  for (const e of enemies) {
    if (e.dead) continue;
    const dx = e.x - player.x, dy = e.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < reach + e.r && Math.sign(dx || player.dir) === player.dir || d < 52) {
      e.hp -= 1;
      e.flash = 0.16;
      e.vx += (dx / (d || 1)) * 340;
      e.vy += (dy / (d || 1)) * 340;
      sfx.hit();
      burst(e.x, e.y - 16, "#ffffff", 8, 150);
      if (e.hp <= 0) killEnemy(e);
    }
  }
}
function killEnemy(e) {
  e.dead = true;
  e.respawnT = 45;
  quest.kills++;
  sfx.enemyDown();
  burst(e.x, e.y - 14, "#ffd93d", 24, 220);
  const roll = Math.random();
  if (roll < 0.42) {
    quest.coins += 2;
    floater(e.x, e.y - 56, "+2 🪙");
    sfx.coin();
  } else if (roll < 0.68 && player.hp < player.maxHp) {
    player.hp = Math.min(player.maxHp, player.hp + 1);
    floater(e.x, e.y - 56, "+1 ♥", "#ff8fa3");
    sfx.heart();
  } else {
    floater(e.x, e.y - 56, `${e.name} bested!`, "#c8f7c5");
  }
  updateHud();
}
function hurtPlayer(dmg, fromX, fromY) {
  if (player.hurtT > 0) return;
  player.hp -= dmg;
  player.hurtT = 1.1;
  sfx.hurt();
  burst(player.x, player.y - 26, "#ff6b6b", 12, 170);
  const d = Math.hypot(player.x - fromX, player.y - fromY) || 1;
  player.vx += ((player.x - fromX) / d) * 300;
  player.vy += ((player.y - fromY) / d) * 300;
  updateHud();
  if (player.hp <= 0) {
    toast("The vale carries you home… (you wake in Embervale)", 4200);
    if (player.riding) { player.riding.ridden = false; player.riding = null; }
    player.x = SPAWN.x; player.y = SPAWN.y;
    player.hp = player.maxHp; player.stamina = 100;
    hour = Math.max(hour, 8);
    updateHud();
  }
}

// ---------------- update ----------------
function update(dt) {
  elapsed += dt;
  hour += dt / 150; // a full day in ~60 minutes of play
  if (hour >= 24) { hour -= 24; day++; }
  $("clock").textContent = fmtClock();
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $("banner").style.opacity = "0"; }

  // Movement input.
  let ix = 0, iy = 0;
  if (keys["a"] || keys["arrowleft"]) ix -= 1;
  if (keys["d"] || keys["arrowright"]) ix += 1;
  if (keys["w"] || keys["arrowup"]) iy -= 1;
  if (keys["s"] || keys["arrowdown"]) iy += 1;
  const len = Math.hypot(ix, iy) || 1;
  ix /= len; iy /= len;
  const sprinting = (keys["shift"]) && player.stamina > 1 && (ix || iy);
  let speed = player.riding ? (sprinting ? 640 : 470) : sprinting ? 352 : 232;
  if (biomeAt(player.x, player.y) === "shore") speed *= 0.82;
  if (sprinting && !player.riding) player.stamina = Math.max(0, player.stamina - dt * 26);
  else player.stamina = Math.min(100, player.stamina + dt * (ix || iy ? 11 : 20));

  const accel = player.riding ? 3.2 : 9;
  player.vx += (ix * speed - player.vx) * Math.min(1, accel * dt);
  player.vy += (iy * speed - player.vy) * Math.min(1, accel * dt);
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  collide(world, player, player.riding ? 30 : player.r);
  player.speedNow = Math.hypot(player.vx, player.vy);
  player.moving = player.speedNow > 26;
  if (Math.abs(player.vx) > 14) player.dir = Math.sign(player.vx);
  if (player.moving) player.walkPhase += dt * (player.riding ? 7 : 11) * (player.speedNow / 230);

  if (player.riding) {
    const h = player.riding;
    h.x = player.x; h.y = player.y + 8;
    h.dir = player.dir;
    h.moving = player.moving;
    if (h.moving) {
      h.legPhase += dt * 13 * (player.speedNow / 470);
      gallopT -= dt;
      if (gallopT <= 0) { gallopT = 0.24; sfx.gallop(); burst(h.x - 30 * h.dir, h.y + 30, "#d9c9a3", 3, 70); }
    }
  }
  if (player.swingT > 0) player.swingT = Math.max(0, player.swingT - dt * 4.2);
  if (player.swingCd > 0) player.swingCd -= dt;
  if (player.hurtT > 0) player.hurtT -= dt;

  // Pickups.
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (Math.hypot(p.x - player.x, p.y - player.y) < 44) {
      p.taken = true;
      if (p.kind === "coin") {
        quest.coins++; sfx.coin();
        floater(p.x, p.y - 34, "+1 🪙");
        burst(p.x, p.y, "#ffd93d", 8, 120);
      } else {
        quest.petals++; sfx.petal();
        floater(p.x, p.y - 34, `🌸 Moonpetal ${quest.petals}/6`, "#ffb3d1");
        burst(p.x, p.y, "#ff8fb8", 12, 140);
        if (quest.sanaStage === 1 && quest.petals >= 6) toast("6 moonpetals! Return to Sana in Embervale 🌸");
      }
      updateHud();
    }
  }

  // Discovery + place banners.
  let place = "";
  if (Math.hypot(player.x - VILLAGE.x, player.y - VILLAGE.y) < 460) place = "village";
  for (const lm of LANDMARKS) {
    if (Math.hypot(player.x - lm.x, player.y - lm.y) < 340) {
      place = lm.id;
      if (!quest.discovered[lm.id]) {
        quest.discovered[lm.id] = true;
        sfx.discover();
        banner(lm.name, lm.sub);
        floater(player.x, player.y - 90, "🗺 Discovered!", "#9fe8ff");
        if (lm.id === "oasis") { quest.coins += 5; floater(player.x, player.y - 118, "+5 🪙 oasis cache"); updateHud(); }
      }
    }
  }
  if (place && place !== currentPlace) {
    currentPlace = place;
    if (place === "village" && quest.discovered.village && elapsed > 4) banner("Embervale", "the village of embers");
  } else if (!place) currentPlace = "";

  // Enemies: wander, chase, bite.
  for (const e of enemies) {
    if (e.flash > 0) e.flash -= dt;
    if (e.dead) {
      e.respawnT -= dt;
      if (e.respawnT <= 0 && Math.hypot(player.x - e.homeX, player.y - e.homeY) > 700) {
        e.dead = false; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY;
      }
      continue;
    }
    const dx = player.x - e.x, dy = player.y - e.y;
    const d = Math.hypot(dx, dy);
    let tx = 0, ty = 0;
    if (d < 380 && mode === "play") {
      tx = (dx / (d || 1)) * e.speed; ty = (dy / (d || 1)) * e.speed;
      e.moving = true;
    } else {
      e.wanderA += (Math.random() - 0.5) * dt * 2.2;
      const homeD = Math.hypot(e.homeX - e.x, e.homeY - e.y);
      const a = homeD > 240 ? Math.atan2(e.homeY - e.y, e.homeX - e.x) : e.wanderA;
      tx = Math.cos(a) * e.speed * 0.32; ty = Math.sin(a) * e.speed * 0.32;
      e.moving = homeD > 30;
    }
    e.vx += (tx - e.vx) * Math.min(1, 4 * dt);
    e.vy += (ty - e.vy) * Math.min(1, 4 * dt);
    e.x += e.vx * dt; e.y += e.vy * dt;
    collide(world, e, e.r);
    if (Math.abs(e.vx) > 8) e.dir = Math.sign(e.vx);
    e.phase += dt * (e.moving ? 8 : 2.4);
    e.atkCd -= dt;
    if (d < e.r + player.r + 12 && e.atkCd <= 0 && mode === "play") {
      e.atkCd = 0.95;
      hurtPlayer(e.dmg, e.x, e.y);
    }
  }

  // Particles / floaters.
  for (const p of state.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) { f.life -= dt; f.y -= dt * 42; }
  state.floaters = state.floaters.filter((f) => f.life > 0);

  // Camera follows with a look-ahead toward travel.
  const lookX = player.vx * 0.32, lookY = player.vy * 0.32;
  const tx = Math.max(0, Math.min(WORLD.w - vw, player.x + lookX - vw / 2));
  const ty = Math.max(0, Math.min(WORLD.h - vh, player.y + lookY - vh / 2));
  state.cam.x += (tx - state.cam.x) * Math.min(1, 5 * dt);
  state.cam.y += (ty - state.cam.y) * Math.min(1, 5 * dt);

  state.target = questTarget(quest, player);
  const distEl = $("questDist");
  if (state.target) {
    const d = Math.round(Math.hypot(state.target.x - player.x, state.target.y - player.y) / 10);
    const arrow = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"][
      Math.round(((Math.atan2(state.target.y - player.y, state.target.x - player.x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8];
    distEl.textContent = `${arrow} ${state.target.label} · ${d} m`;
  } else distEl.textContent = "";

  const it = mode === "play" ? nearestInteractable() : null;
  const prompt = $("prompt");
  if (it) {
    prompt.innerHTML = `<b>E</b> — ${it.label}`;
    prompt.classList.remove("hidden");
  } else prompt.classList.add("hidden");

  $("stam").style.width = `${Math.max(0, player.stamina)}%`;
}

// ---------------- input ----------------
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  keys[k] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) ev.preventDefault();
  initAudio();
  if (mode === "title" && (k === "enter" || k === " ")) startGame();
  else if (mode === "dialog" && (k === "e" || k === "enter" || k === " ")) advanceDialog();
  else if (mode === "play") {
    if (k === "e") interact();
    else if (k === " ") swingSword();
    else if (k === "m") mode = "map";
    else if (k === "p" || k === "escape" || k === "?") { mode = "pause"; $("pause").classList.remove("hidden"); }
    else if (k === "n") toast(toggleMute() ? "🔇 Sound off" : "🔊 Sound on");
  } else if (mode === "map" && (k === "m" || k === "escape" || k === "e")) mode = "play";
  else if (mode === "pause" && (k === "p" || k === "escape" || k === "enter")) {
    mode = "play"; $("pause").classList.add("hidden");
  }
});
window.addEventListener("keyup", (ev) => { keys[ev.key.toLowerCase()] = false; });
canvas.addEventListener("mousemove", (ev) => { mouse = { x: ev.clientX, y: ev.clientY }; });
canvas.addEventListener("mousedown", () => {
  initAudio();
  if (mode === "dialog") advanceDialog();
  else if (mode === "play") {
    player.dir = mouse.x + state.cam.x >= player.x ? 1 : -1;
    swingSword();
  }
});

function startGame() {
  initAudio();
  mode = "play";
  quest.startedAt = performance.now();
  $("title").classList.add("hidden");
  $("hud").classList.remove("hidden");
  banner("Embervale", "the village of embers");
  updateHud(); updateQuestHud();
  toast("Speak with Elder Mira ◆ follow the gold marker", 4200);
}
$("beginBtn").addEventListener("click", startGame);
$("resumeBtn").addEventListener("click", () => { mode = "play"; $("pause").classList.add("hidden"); });
$("againBtn").addEventListener("click", () => {
  $("win").classList.add("hidden");
  mode = "play";
  toast("Free roam: the vale is yours 🌄");
});

// ---------------- screenshot staging (?shot=1..4) ----------------
// Poses real game scenes so the entry's screenshots are true renders.
function stageShot(n) {
  startGame();
  quest.stage = 1;
  bannerT = 0;
  $("banner").style.opacity = "0";
  $("toast").style.opacity = "0";
  if (n === 1) { // village vista, quest underway
    player.x = VILLAGE.x - 190; player.y = VILLAGE.y + 330; player.dir = 1;
    quest.coins = 7; quest.petals = 2;
    state.cam.x = player.x - vw / 2; state.cam.y = player.y - vh / 2;
  } else if (n === 2) { // riding the road to Ember Tower
    const h = horses[0];
    player.x = 1830; player.y = 1450; player.dir = -1;
    player.riding = h; h.ridden = true; h.x = player.x; h.y = player.y + 8; h.dir = -1; h.moving = true;
    quest.shards = { lighthouse: true }; quest.coins = 12; quest.petals = 3;
    quest.discovered = { village: true, tower: true, lake: true, lighthouse: true };
    hour = 16.4;
    state.cam.x = player.x - vw / 2; state.cam.y = player.y - vh / 2;
  } else if (n === 3) { // shard guardian fight at the Sunken Ruins
    player.x = 3780; player.y = 2820; player.dir = 1; player.swingT = 0.55;
    quest.shards = { lighthouse: true, tower: true }; quest.coins = 16; quest.petals = 4;
    quest.discovered = { village: true, tower: true, ruins: true, lighthouse: true, lake: true };
    hour = 11.1;
    state.cam.x = player.x - vw / 2; state.cam.y = player.y - vh / 2;
  } else if (n === 4) { // the world map, mid-journey
    quest.shards = { lighthouse: true, tower: true, shrine: true };
    quest.coins = 19; quest.petals = 5;
    quest.discovered = { village: true, tower: true, ruins: true, lighthouse: true, lake: true, shrine: true, oasis: true, altar: true };
    player.x = 3300; player.y = 1950;
    mode = "map";
  }
  updateHud(); updateQuestHud();
  state.target = questTarget(quest, player);
}
const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) stageShot(Number(shotParam));

// ---------------- main loop ----------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (mode === "play" || mode === "dialog") update(mode === "dialog" ? dt * 0.25 : dt);
  else if (mode === "title") {
    // Slow pan across the vale behind the title.
    const cx = VILLAGE.x + Math.sin(t * 0.07) * 620;
    const cy = VILLAGE.y - 260 + Math.cos(t * 0.05) * 300;
    state.cam.x = Math.max(0, Math.min(WORLD.w - vw, cx - vw / 2));
    state.cam.y = Math.max(0, Math.min(WORLD.h - vh, cy - vh / 2));
    state.target = null;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawScene(ctx, vw, vh, state, t);
  drawDayNight(ctx, vw, vh, hour);
  if (mode !== "title") drawMinimap(mmCtx, state, t);
  if (mode === "map") drawFullMap(ctx, vw, vh, state, t);
  requestAnimationFrame(frame);
}
updateHud(); updateQuestHud();
requestAnimationFrame(frame);

// Tiny handle for automated smoke tests.
window.__ember = { player, quest, state, startGame, interact, swingSword, stageShot };
