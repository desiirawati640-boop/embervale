// EMBERVALE rendering: terrain, roads, landmarks, people, the map.
// All art is drawn in code on Canvas 2D — no image files anywhere.

import { WORLD, ROADS, LANDMARKS, HOUSES, VILLAGE, LAKE } from "./config.js";
import { biomeAt, BIOME_COLORS, noise } from "./world.js";

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
}
function shadow(ctx, x, y, rx, ry = rx * 0.36) {
  ellipse(ctx, x, y, rx, ry, "rgba(20,35,20,0.28)");
}
function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

// ---------- ground ----------
function drawTerrain(ctx, cam, vw, vh, t) {
  const cell = 46;
  const x0 = Math.floor(cam.x / cell) * cell, y0 = Math.floor(cam.y / cell) * cell;
  for (let y = y0; y < cam.y + vh + cell; y += cell) {
    for (let x = x0; x < cam.x + vw + cell; x += cell) {
      const b = biomeAt(x + cell / 2, y + cell / 2);
      const shades = BIOME_COLORS[b];
      const n = noise(x * 0.004, y * 0.004);
      ctx.fillStyle = shades[n < 0.38 ? 0 : n > 0.66 ? 2 : 1];
      ctx.fillRect(x - cam.x, y - cam.y, cell + 1, cell + 1);
      if ((b === "water" || b === "sea") && noise(x * 0.02 + t * 0.15, y * 0.02) > 0.72) {
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(x - cam.x + 8, y - cam.y + 20, 22, 3);
      }
    }
  }
  // Border mountains: the vale's rim.
  ctx.fillStyle = "#6d7c8c";
  const rim = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.7); ctx.lineTo(x, y - s); ctx.lineTo(x + s, y + s * 0.7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f4f8fb";
    ctx.beginPath();
    ctx.moveTo(x - s * 0.34, y - s * 0.42); ctx.lineTo(x, y - s); ctx.lineTo(x + s * 0.34, y - s * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6d7c8c";
  };
  for (let x = 0; x <= WORLD.w; x += 150) { rim(x - cam.x, 26 - cam.y, 95); }
  for (let y = 0; y <= WORLD.h; y += 150) { rim(16 - cam.x, y - cam.y, 90); rim(WORLD.w - 16 - cam.x, y - cam.y, 90); }
}

function drawRoads(ctx, cam) {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const pass of [[46, "#c9a86a"], [36, "#dcbd82"], [26, "#e8cc96"]]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y));
      ctx.stroke();
    }
  }
  // Village plaza.
  ellipse(ctx, VILLAGE.x - cam.x, VILLAGE.y + 40 - cam.y, 300, 215, "#e2c78d");
  ellipse(ctx, VILLAGE.x - cam.x, VILLAGE.y + 40 - cam.y, 262, 182, "#ecd3a0");
}

// ---------- scenery ----------
function drawTree(ctx, x, y, tr, t) {
  const s = tr.s, sway = Math.sin(t * 1.3 + tr.sway) * 2;
  shadow(ctx, x, y + 8 * s, 30 * s);
  ctx.fillStyle = "#6d4c2f";
  ctx.fillRect(x - 4 * s, y - 6 * s, 8 * s, 20 * s);
  if (tr.pine) {
    const greens = tr.snow ? ["#2f6b4f", "#35785a", "#3f8767"] : ["#256b35", "#2d7d3f", "#35934a"];
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s, top = y - (78 - i * 24) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + sway * i * 0.4, top + 40 * s);
      ctx.lineTo(x + sway * i * 0.4, top);
      ctx.lineTo(x + w / 2 + sway * i * 0.4, top + 40 * s);
      ctx.closePath(); ctx.fill();
    }
    if (tr.snow) ellipse(ctx, x + sway, y - 76 * s, 10 * s, 5 * s, "#ffffff");
  } else {
    ellipse(ctx, x + sway, y - 34 * s, 34 * s, 30 * s, "#2e7d32");
    ellipse(ctx, x - 20 * s + sway, y - 22 * s, 24 * s, 20 * s, "#388e3c");
    ellipse(ctx, x + 20 * s + sway, y - 24 * s, 25 * s, 21 * s, "#43a047");
    ellipse(ctx, x - 8 * s + sway, y - 44 * s, 15 * s, 11 * s, "#66bb6a");
    ctx.fillStyle = "#e53935";
    for (const [ax, ay] of [[-16, -30], [12, -38], [20, -18], [-24, -16]]) {
      ctx.beginPath(); ctx.arc(x + ax * s + sway, y + ay * s, 3.4 * s, 0, TAU); ctx.fill();
    }
  }
}

function drawRock(ctx, x, y, r) {
  shadow(ctx, x, y + 6 * r.s, 26 * r.s);
  ctx.fillStyle = r.grey ? "#8d99a6" : "#9c8b78";
  ctx.beginPath();
  ctx.moveTo(x - 26 * r.s, y + 10 * r.s); ctx.lineTo(x - 14 * r.s, y - 18 * r.s);
  ctx.lineTo(x + 8 * r.s, y - 26 * r.s); ctx.lineTo(x + 26 * r.s, y + 6 * r.s);
  ctx.lineTo(x + 12 * r.s, y + 14 * r.s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath();
  ctx.moveTo(x - 14 * r.s, y - 18 * r.s); ctx.lineTo(x + 8 * r.s, y - 26 * r.s);
  ctx.lineTo(x + 14 * r.s, y - 6 * r.s); ctx.lineTo(x - 4 * r.s, y - 4 * r.s);
  ctx.closePath(); ctx.fill();
}

function drawHouse(ctx, x, y, roof, w, h, t) {
  shadow(ctx, x, y + h * 0.52, w * 0.62, h * 0.3);
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 8, "#f3e2c2");
  ctx.strokeStyle = "#c8a876"; ctx.lineWidth = 3;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  // Roof with a ridge and shingles.
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14, y - h / 2 + 6); ctx.lineTo(x, y - h / 2 - h * 0.62);
  ctx.lineTo(x + w / 2 + 14, y - h / 2 + 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2 - h * 0.62); ctx.lineTo(x + w / 2 + 14, y - h / 2 + 6);
  ctx.lineTo(x + 10, y - h / 2 + 6); ctx.closePath(); ctx.fill();
  // Door, glowing windows, chimney smoke.
  roundRect(ctx, x - 13, y + h / 2 - 44, 26, 44, 10, "#6d4c2f");
  ctx.fillStyle = "#ffd76e";
  ctx.fillRect(x - w / 2 + 16, y - 8, 22, 24); ctx.fillRect(x + w / 2 - 38, y - 8, 22, 24);
  ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2 + 16, y - 8, 22, 24); ctx.strokeRect(x + w / 2 - 38, y - 8, 22, 24);
  const puff = ((t * 0.35 + x * 0.001) % 1 + 1) % 1;
  ellipse(ctx, x + w * 0.28 + puff * 16, y - h / 2 - h * 0.5 - puff * 42,
    7 + puff * 13, 5 + puff * 9, `rgba(255,255,255,${0.5 - puff * 0.42})`);
}

function drawVillage(ctx, cam, t) {
  for (const [hx, hy, roof, w, h] of HOUSES) drawHouse(ctx, hx - cam.x, hy - cam.y, roof, w, h, t);
  const vx = VILLAGE.x - cam.x, vy = VILLAGE.y - cam.y;
  // Well.
  shadow(ctx, vx, vy + 72, 48, 16);
  ellipse(ctx, vx, vy + 60, 44, 30, "#8d99a6");
  ellipse(ctx, vx, vy + 56, 34, 22, "#2e7ab8");
  ctx.fillStyle = "#6d4c2f"; ctx.fillRect(vx - 40, vy + 6, 7, 52); ctx.fillRect(vx + 33, vy + 6, 7, 52);
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(vx - 52, vy + 10); ctx.lineTo(vx, vy - 26); ctx.lineTo(vx + 52, vy + 10);
  ctx.closePath(); ctx.fill();
  // Market stalls with striped awnings.
  for (const [sx, sy, c1] of [[-215, 150, "#e67e22"], [205, 165, "#16a085"], [-60, 265, "#8e44ad"]]) {
    const x = vx + sx, y = vy + sy;
    shadow(ctx, x, y + 34, 62, 18);
    roundRect(ctx, x - 52, y - 6, 104, 42, 6, "#a9743f");
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#fdf6e3" : c1;
      ctx.beginPath();
      ctx.moveTo(x - 60 + i * 20, y - 8); ctx.lineTo(x - 50 + i * 20, y - 40);
      ctx.lineTo(x - 30 + i * 20, y - 40); ctx.lineTo(x - 40 + i * 20, y - 8);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#e53935";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 34 + i * 17, y + 14, 6, 0, TAU); ctx.fill(); }
  }
  // Lamps and bunting around the plaza.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, x = vx + Math.cos(a) * 285, y = vy + 40 + Math.sin(a) * 200;
    ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 44); ctx.stroke();
    const glow = ctx.createRadialGradient(x, y - 50, 2, x, y - 50, 34);
    glow.addColorStop(0, "rgba(255,214,110,0.85)"); glow.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 50, 34, 0, TAU); ctx.fill();
    ellipse(ctx, x, y - 50, 7, 9, "#ffe9a8");
  }
  // Stable sign where Bramble waits.
  roundRect(ctx, vx - 330, vy + 300, 128, 34, 8, "#6d4c2f");
  ctx.fillStyle = "#ffe9b0"; ctx.font = "900 17px Trebuchet MS"; ctx.textAlign = "center";
  ctx.fillText("STABLE", vx - 266, vy + 323);
}

// ---------- landmarks ----------
function drawLandmark(ctx, lm, cam, t, quest) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (lm.kind === "shrine") {
    shadow(ctx, x, y + 46, 92, 26);
    ctx.fillStyle = "#b8c4ce";
    ctx.fillRect(x - 72, y - 66, 20, 118); ctx.fillRect(x + 52, y - 66, 20, 118);
    ctx.fillRect(x - 88, y - 92, 176, 24);
    ctx.fillStyle = "#93a5b3"; ctx.fillRect(x - 88, y - 92, 176, 8);
    for (let i = -1; i <= 1; i++) {
      const bx = x + i * 48, sway = Math.sin(t * 2 + i) * 5;
      ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx, y - 68); ctx.lineTo(bx + sway, y - 34); ctx.stroke();
      ellipse(ctx, bx + sway, y - 26, 13, 15, "#f5c542");
      ellipse(ctx, bx + sway - 4, y - 31, 4, 5, "#ffe9a8");
    }
    ellipse(ctx, x, y + 52, 96, 24, "rgba(255,255,255,0.55)");
  } else if (lm.kind === "tower") {
    shadow(ctx, x, y + 66, 76, 24);
    roundRect(ctx, x - 46, y - 190, 92, 252, 12, "#7f8c99");
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 46, y - 150 + i * 38, 92, 5);
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.moveTo(x - 62, y - 186); ctx.lineTo(x, y - 262); ctx.lineTo(x + 62, y - 186);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76e"; ctx.fillRect(x - 11, y - 150, 22, 30); ctx.fillRect(x - 11, y - 84, 22, 30);
    roundRect(ctx, x - 17, y + 8, 34, 54, 14, "#4e342e");
    const fl = 1 + Math.sin(t * 9) * 0.16;
    const glow = ctx.createRadialGradient(x, y - 268, 2, x, y - 268, 58 * fl);
    glow.addColorStop(0, "rgba(255,170,60,0.95)"); glow.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 268, 58 * fl, 0, TAU); ctx.fill();
    ellipse(ctx, x, y - 268, 12 * fl, 18 * fl, "#ffb347");
    ellipse(ctx, x, y - 262, 6 * fl, 10 * fl, "#fff3b0");
  } else if (lm.kind === "mine") {
    shadow(ctx, x, y + 70, 150, 34);
    ctx.fillStyle = "#8a7a5c";
    ctx.beginPath(); ctx.moveTo(x - 170, y + 72); ctx.lineTo(x - 60, y - 130);
    ctx.lineTo(x + 70, y - 150); ctx.lineTo(x + 175, y + 72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9c8a68";
    ctx.beginPath(); ctx.moveTo(x - 60, y - 130); ctx.lineTo(x + 70, y - 150);
    ctx.lineTo(x + 110, y + 72); ctx.lineTo(x - 10, y + 72); ctx.closePath(); ctx.fill();
    ellipse(ctx, x, y + 34, 52, 62, "#2b2118");
    ellipse(ctx, x, y + 40, 40, 50, "#171008");
    ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(x - 58, y + 78); ctx.lineTo(x - 52, y - 16);
    ctx.moveTo(x + 58, y + 78); ctx.lineTo(x + 52, y - 16);
    ctx.moveTo(x - 62, y - 22); ctx.lineTo(x + 62, y - 22); ctx.stroke();
    ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 26, y + 96); ctx.lineTo(x - 20, y + 190);
    ctx.moveTo(x + 26, y + 96); ctx.lineTo(x + 20, y + 190); ctx.stroke();
    roundRect(ctx, x - 34, y + 84, 68, 34, 6, "#7a5230");
    ellipse(ctx, x, y + 86, 30, 10, "#7dd3fc");
  } else if (lm.kind === "oasis") {
    ellipse(ctx, x, y + 30, 190, 105, "#f2d68e");
    ellipse(ctx, x, y + 34, 140, 76, "#3fa7c4");
    ellipse(ctx, x - 30, y + 22, 84, 40, "#55bcd6");
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(x - 70 + Math.sin(t * 1.6) * 8, y + 18, 46, 4);
    ctx.fillRect(x + 12 + Math.cos(t * 1.3) * 8, y + 52, 38, 4);
    for (const [px, py, lean] of [[-150, -30, -1], [150, -46, 1], [-105, 78, -1], [128, 66, 1]]) {
      const bx = x + px, by = y + py;
      ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + lean * 14, by - 56, bx + lean * 30, by - 96); ctx.stroke();
      ctx.strokeStyle = "#2e9e57"; ctx.lineWidth = 7;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.4;
        ctx.beginPath(); ctx.moveTo(bx + lean * 30, by - 96);
        ctx.quadraticCurveTo(bx + lean * 30 + Math.cos(a) * 34, by - 96 + Math.sin(a) * 20 - 12,
          bx + lean * 30 + Math.cos(a) * 58, by - 96 + Math.sin(a) * 30 + 12);
        ctx.stroke();
      }
    }
  } else if (lm.kind === "ruins") {
    ellipse(ctx, x, y + 60, 230, 92, "rgba(63,140,160,0.5)");
    shadow(ctx, x, y + 70, 180, 36);
    const column = (cx, h, broken) => {
      roundRect(ctx, cx - 17, y + 56 - h, 34, h, 5, "#cfd4d2");
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(cx - 17, y + 56 - h, 8, h);
      roundRect(ctx, cx - 23, y + 48 - h, 46, 14, 4, "#b9c0be");
      if (!broken) roundRect(ctx, cx - 23, y + 44, 46, 14, 4, "#b9c0be");
      ctx.fillStyle = "#4e9a51";
      ellipse(ctx, cx + 8, y + 50 - h, 16, 7, "#4e9a51");
    };
    column(x - 130, 170, false); column(x - 62, 96, true);
    column(x + 62, 140, false); column(x + 132, 74, true);
    ctx.fillStyle = "#cfd4d2"; ctx.fillRect(x - 156, y - 128, 150, 20);
    ctx.save(); ctx.translate(x + 96, y + 74); ctx.rotate(0.5);
    roundRect(ctx, -46, -15, 92, 30, 8, "#bfc7c4"); ctx.restore();
    ellipse(ctx, x - 40, y + 88, 34, 10, "#57a773");
    ellipse(ctx, x + 66, y + 96, 26, 8, "#57a773");
  } else if (lm.kind === "lighthouse") {
    shadow(ctx, x, y + 74, 74, 24);
    for (let i = 0; i < 5; i++) {
      const w = 84 - i * 9;
      ctx.fillStyle = i % 2 ? "#e74c3c" : "#fdfefe";
      ctx.fillRect(x - w / 2, y + 62 - (i + 1) * 52, w, 52);
    }
    ctx.fillStyle = "#2e4053"; ctx.fillRect(x - 34, y - 224, 68, 30);
    const beamA = t * 0.55;
    const grad = ctx.createRadialGradient(x, y - 208, 4, x, y - 208, 340);
    grad.addColorStop(0, "rgba(255,240,170,0.55)"); grad.addColorStop(1, "rgba(255,240,170,0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(x, y - 208);
    ctx.arc(x, y - 208, 340, beamA - 0.16, beamA + 0.16); ctx.closePath(); ctx.fill();
    ellipse(ctx, x, y - 208, 17, 15, "#fff6bf");
    ctx.fillStyle = "#2e4053";
    ctx.beginPath(); ctx.moveTo(x - 42, y - 222); ctx.lineTo(x, y - 262); ctx.lineTo(x + 42, y - 222);
    ctx.closePath(); ctx.fill();
    roundRect(ctx, x - 15, y + 14, 30, 48, 12, "#4e342e");
  } else if (lm.kind === "altar") {
    shadow(ctx, x, y + 56, 150, 34);
    ellipse(ctx, x, y + 44, 168, 62, "#d9c9a3");
    ellipse(ctx, x, y + 40, 138, 50, "#e9dcba");
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      const sx = x + Math.cos(a) * 138, sy = y + 40 + Math.sin(a) * 50;
      roundRect(ctx, sx - 13, sy - 64, 26, 70, 6, "#aeb8bf");
      ellipse(ctx, sx, sy - 64, 15, 7, "#cdd6dc");
    }
    roundRect(ctx, x - 42, y - 26, 84, 72, 8, "#93a5b3");
    roundRect(ctx, x - 54, y - 40, 108, 20, 7, "#b8c4ce");
    const placed = quest.stage >= 4 ? 5 : 0;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.62;
      const sx = x + Math.cos(a) * 40, sy = y - 52 + Math.sin(a) * 16 + Math.sin(t * 2 + i) * 3;
      drawShardGem(ctx, sx, sy, placed > i ? 1 : 0.28, t);
    }
    if (quest.stage >= 4) {
      const glow = ctx.createRadialGradient(x, y - 70, 4, x, y - 70, 210);
      glow.addColorStop(0, "rgba(255,220,120,0.75)"); glow.addColorStop(1, "rgba(255,220,120,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 70, 210, 0, TAU); ctx.fill();
    }
  } else if (lm.kind === "lake") {
    // A little dock on the north shore.
    ctx.fillStyle = "#8a6a42";
    ctx.fillRect(x - 90, y - LAKE.ry + 6, 26, 120);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 90, y - LAKE.ry + 14 + i * 19, 26, 4);
  }
  // A waiting Sun Shard on its pedestal, south of the landmark.
  if (lm.shard && !quest.shards[lm.id]) {
    const sx = x, sy = y + 128;
    shadow(ctx, sx, sy + 30, 40, 13);
    roundRect(ctx, sx - 26, sy + 6, 52, 30, 6, "#93a5b3");
    roundRect(ctx, sx - 34, sy - 4, 68, 14, 6, "#b8c4ce");
    const bobY = sy - 34 + Math.sin(t * 2.4) * 6;
    const glow = ctx.createRadialGradient(sx, bobY, 2, sx, bobY, 74);
    glow.addColorStop(0, "rgba(255,214,90,0.8)"); glow.addColorStop(1, "rgba(255,214,90,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, bobY, 74, 0, TAU); ctx.fill();
    drawShardGem(ctx, sx, bobY, 1.5, t);
  }
}

export function drawShardGem(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#ffd93d";
  ctx.beginPath();
  ctx.moveTo(0, -20); ctx.lineTo(13, -4); ctx.lineTo(7, 18); ctx.lineTo(-7, 18); ctx.lineTo(-13, -4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(13, -4); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  const tw = 0.6 + Math.sin(t * 5 + x) * 0.4;
  ctx.fillRect(-1.5, -26 * tw, 3, 10 * tw); ctx.fillRect(-6 * tw, -20, 12 * tw, 3);
  ctx.restore();
}

// ---------- creatures & people ----------
export function drawPerson(ctx, x, y, opts) {
  const { color, hat, dir = 1, walk = 0, moving = false, player = false, swing = 0, name = null } = opts;
  shadow(ctx, x, y + 24, 21, 8);
  const bob = moving ? Math.abs(Math.sin(walk)) * 4 : Math.sin(walk * 0.4) * 1.2;
  const legSwing = moving ? Math.sin(walk) * 9 : 0;
  ctx.strokeStyle = "#4a3728"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 8 - bob); ctx.lineTo(x - 6 + legSwing, y + 24);
  ctx.moveTo(x + 6, y + 8 - bob); ctx.lineTo(x + 6 - legSwing, y + 24);
  ctx.stroke();
  // Tunic body with belt.
  roundRect(ctx, x - 15, y - 22 - bob, 30, 34, 11, color);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  roundRect(ctx, x - 15, y - 22 - bob, 12, 34, 11, "rgba(255,255,255,0.22)");
  ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 15, y + 2 - bob, 30, 6);
  ctx.fillStyle = "#f5c542"; ctx.fillRect(x - 4, y + 2 - bob, 8, 6);
  // Arms; the player's sword arm swings in an arc.
  ctx.strokeStyle = color; ctx.lineWidth = 8;
  const armSwing = moving ? Math.sin(walk) * 7 : 0;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 14 - bob); ctx.lineTo(x - 21, y + 4 - bob + armSwing); ctx.stroke();
  if (player) {
    const base = dir >= 0 ? -0.5 : Math.PI + 0.5;
    const a = swing > 0 ? base + dir * (1 - swing) * 2.4 - dir * 1.2 : base + dir * 0.9;
    const hx = x + 15 * dir, hy = y - 12 - bob;
    ctx.beginPath(); ctx.moveTo(x + 14, y - 14 - bob); ctx.lineTo(hx, hy + 8); ctx.stroke();
    ctx.save(); ctx.translate(hx, hy + 8); ctx.rotate(a);
    ctx.fillStyle = "#dfe6ec";
    ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(46, 0); ctx.lineTo(6, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f5c542"; ctx.fillRect(2, -7, 5, 14);
    ctx.fillStyle = "#6d4c2f"; ctx.fillRect(-7, -2.5, 9, 5);
    if (swing > 0) {
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 44, -0.7, 0.7); ctx.stroke();
    }
    ctx.restore();
    // Scarf tails behind.
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath();
    ctx.moveTo(x - 8 * dir, y - 24 - bob);
    ctx.quadraticCurveTo(x - 30 * dir, y - 16 - bob + Math.sin(walk * 1.4) * 4, x - 34 * dir, y - 2 - bob);
    ctx.lineTo(x - 14 * dir, y - 8 - bob); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(x + 14, y - 14 - bob); ctx.lineTo(x + 21, y + 4 - bob - armSwing); ctx.stroke();
  }
  // Head, hair/hat, face.
  ellipse(ctx, x, y - 36 - bob, 14, 15, "#f2c79b");
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.arc(x, y - 40 - bob, 15, Math.PI, TAU); ctx.fill();
  ellipse(ctx, x, y - 40 - bob, 19, 5, hat);
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(x + 5 * dir, y - 35 - bob, 2.1, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 3 * dir, y - 35 - bob, 2.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#a05a3a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 1 * dir, y - 30 - bob, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (name) {
    ctx.font = "800 14px Trebuchet MS"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    const w = ctx.measureText(name).width + 16;
    roundRect(ctx, x - w / 2, y - 84 - bob, w, 22, 11, "rgba(20,32,24,0.72)");
    ctx.fillStyle = "#ffe9b0"; ctx.fillText(name, x, y - 69 - bob);
  }
}

export function drawHorse(ctx, x, y, horse, t) {
  const gallop = horse.moving ? Math.sin(horse.legPhase) : 0;
  shadow(ctx, x, y + 26, 46, 14);
  ctx.save(); ctx.translate(x, y); ctx.scale(horse.dir, 1);
  // Legs.
  ctx.strokeStyle = "#7a4a2b"; ctx.lineWidth = 8; ctx.lineCap = "round";
  const legs = horse.moving
    ? [[-30, gallop * 16], [-22, -gallop * 16], [26, -gallop * 16], [34, gallop * 16]]
    : [[-30, 0], [-20, 2], [26, 2], [34, 0]];
  for (const [lx, off] of legs) {
    ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(lx + off, 34); ctx.stroke();
  }
  // Tail and body.
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-46, -14);
  ctx.quadraticCurveTo(-66, 2 + Math.sin(t * 3) * 4, -58, 26); ctx.stroke();
  ellipse(ctx, 0, -8, 50, 26, "#96613a");
  ellipse(ctx, -6, -16, 40, 19, "#a96f42");
  // Neck, head, mane, ear.
  ctx.fillStyle = "#96613a";
  ctx.beginPath(); ctx.moveTo(34, -24); ctx.lineTo(62, -52); ctx.lineTo(76, -40); ctx.lineTo(50, -4);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 74, -44, 20, 12, "#a96f42");
  ellipse(ctx, 88, -38, 9, 7, "#c08a5c");
  ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(66, -50, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = "#7a4a2b";
  ctx.beginPath(); ctx.moveTo(54, -58); ctx.lineTo(60, -74); ctx.lineTo(66, -56); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(58, -60); ctx.quadraticCurveTo(38, -36, 34, -12); ctx.stroke();
  // Saddle and blanket.
  roundRect(ctx, -20, -34, 42, 22, 7, "#c0392b");
  roundRect(ctx, -14, -40, 30, 16, 6, "#6d4c2f");
  ctx.restore();
  if (!horse.ridden) {
    ctx.font = "800 14px Trebuchet MS"; ctx.textAlign = "center";
    roundRect(ctx, x - 44, y - 104, 88, 22, 11, "rgba(20,32,24,0.72)");
    ctx.fillStyle = "#ffe9b0"; ctx.fillText(horse.name, x, y - 89);
  }
}

export function drawEnemy(ctx, x, y, e, t) {
  const flash = e.flash > 0;
  const squash = 1 + Math.sin(e.phase) * 0.12;
  shadow(ctx, x, y + 20, e.r, e.r * 0.36);
  ctx.save(); ctx.translate(x, y);
  if (e.kind === "slime") {
    ctx.scale(squash, 2 - squash > 1.2 ? 0.9 : 1 / squash);
    ellipse(ctx, 0, -8, 27, 24, flash ? "#ffffff" : "#58d68d");
    ellipse(ctx, -8, -20, 12, 9, flash ? "#fff" : "#82e6ad");
    ctx.fillStyle = "#14532d";
    ctx.beginPath(); ctx.arc(-8, -12, 3.4, 0, TAU); ctx.arc(9, -12, 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#14532d"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -4, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  } else if (e.kind === "wolf") {
    ctx.scale(e.dir, 1);
    ctx.strokeStyle = flash ? "#fff" : "#6e7b8a"; ctx.lineWidth = 7; ctx.lineCap = "round";
    const lp = e.moving ? Math.sin(e.phase * 2) * 10 : 0;
    for (const [lx, o] of [[-20, lp], [-12, -lp], [16, -lp], [24, lp]]) {
      ctx.beginPath(); ctx.moveTo(lx, 6); ctx.lineTo(lx + o, 26); ctx.stroke();
    }
    ellipse(ctx, 0, -8, 36, 19, flash ? "#ffffff" : "#808b96");
    ellipse(ctx, 34, -20, 17, 13, flash ? "#fff" : "#95a3b1");
    ellipse(ctx, 48, -14, 10, 7, flash ? "#fff" : "#aeb9c4");
    ctx.fillStyle = flash ? "#fff" : "#6e7b8a";
    ctx.beginPath(); ctx.moveTo(24, -30); ctx.lineTo(28, -46); ctx.lineTo(36, -30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(38, -30); ctx.lineTo(44, -44); ctx.lineTo(48, -28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.arc(38, -22, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = flash ? "#fff" : "#6e7b8a"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-34, -14); ctx.quadraticCurveTo(-52, -26, -50, -40); ctx.stroke();
  } else if (e.kind === "skeleton") {
    const bone = flash ? "#ffffff" : "#eaeded";
    ctx.strokeStyle = bone; ctx.lineWidth = 6; ctx.lineCap = "round";
    const lp = e.moving ? Math.sin(e.phase * 2) * 8 : 0;
    ctx.beginPath();
    ctx.moveTo(-6, 8); ctx.lineTo(-6 + lp, 26); ctx.moveTo(6, 8); ctx.lineTo(6 - lp, 26);
    ctx.moveTo(-13, -16); ctx.lineTo(-22, 2); ctx.moveTo(13, -16); ctx.lineTo(24, -4);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(0, -18 + i * 9, 14 - i * 2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ellipse(ctx, 0, -38, 15, 16, bone);
    ctx.fillStyle = "#1a1a2e";
    ctx.beginPath(); ctx.arc(-6, -40, 4.4, 0, TAU); ctx.arc(6, -40, 4.4, 0, TAU); ctx.fill();
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath(); ctx.arc(-6, -40, 1.8, 0, TAU); ctx.arc(6, -40, 1.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#1a1a2e"; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 6, -28); ctx.lineTo(i * 6, -22); ctx.stroke(); }
    // Rusty sword.
    ctx.save(); ctx.translate(24, -4); ctx.rotate(0.7 + Math.sin(e.phase) * 0.2);
    ctx.fillStyle = "#b8c4ce"; ctx.fillRect(0, -2.5, 34, 5);
    ctx.fillStyle = "#6d4c2f"; ctx.fillRect(-8, -2, 8, 4); ctx.restore();
  } else if (e.kind === "crab") {
    const body = flash ? "#ffffff" : "#e67e22";
    ctx.strokeStyle = body; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const o = Math.sin(e.phase * 2 + i) * 5;
      ctx.beginPath(); ctx.moveTo(-20, 4 + i * 6); ctx.lineTo(-38, 14 + i * 7 + o); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 4 + i * 6); ctx.lineTo(38, 14 + i * 7 - o); ctx.stroke();
    }
    ellipse(ctx, 0, -4, 30, 21, body);
    ellipse(ctx, -8, -12, 15, 9, flash ? "#fff" : "#f39c4a");
    for (const s of [-1, 1]) {
      ellipse(ctx, s * 36, -18, 14, 11, body);
      ctx.fillStyle = flash ? "#fff" : "#d35400";
      ctx.beginPath(); ctx.moveTo(s * 44, -24); ctx.lineTo(s * 58, -34); ctx.lineTo(s * 50, -16);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = body; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, -20); ctx.lineTo(-10, -34); ctx.moveTo(8, -20); ctx.lineTo(10, -34); ctx.stroke();
    ctx.fillStyle = "#1a1a2e";
    ctx.beginPath(); ctx.arc(-10, -36, 4, 0, TAU); ctx.arc(10, -36, 4, 0, TAU); ctx.fill();
  } else { // scorpion
    const body = flash ? "#ffffff" : "#b7950b";
    ctx.strokeStyle = body; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-14, i * 7); ctx.lineTo(-34, 10 + i * 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, i * 7); ctx.lineTo(34, 10 + i * 8); ctx.stroke();
    }
    ellipse(ctx, 0, 0, 24, 17, body);
    ellipse(ctx, 0, -14, 16, 12, flash ? "#fff" : "#d4ac0d");
    for (const s of [-1, 1]) {
      ellipse(ctx, s * 30, -22, 12, 9, body);
      ctx.fillStyle = "#7d6608";
      ctx.beginPath(); ctx.moveTo(s * 38, -28); ctx.lineTo(s * 50, -38); ctx.lineTo(s * 44, -20);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = body; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(-34, 26, -30, -16 + Math.sin(e.phase) * 5); ctx.stroke();
    ctx.fillStyle = "#7d6608";
    ctx.beginPath(); ctx.moveTo(-38, -14); ctx.lineTo(-28, -34); ctx.lineTo(-20, -12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.arc(-6, -18, 3, 0, TAU); ctx.arc(6, -18, 3, 0, TAU); ctx.fill();
  }
  ctx.restore();
  if (e.hp < e.maxHp) {
    roundRect(ctx, x - 26, y - 62, 52, 8, 4, "rgba(0,0,0,0.55)");
    roundRect(ctx, x - 24, y - 60, 48 * Math.max(0, e.hp / e.maxHp), 4, 2, "#e74c3c");
  }
}

// ---------- the whole scene ----------
export function drawScene(ctx, vw, vh, state, t) {
  const { cam, world, player, npcs, enemies, horses, quest, particles, floaters, target } = state;
  drawTerrain(ctx, cam, vw, vh, t);
  drawRoads(ctx, cam);

  const inView = (x, y, m = 220) => x > cam.x - m && x < cam.x + vw + m && y > cam.y - m && y < cam.y + vh + m;

  // Flat ground detail first.
  for (const f of world.flowers) if (inView(f.x, f.y, 40)) {
    ctx.fillStyle = f.c;
    const x = f.x - cam.x, y = f.y - cam.y;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.57) * 4, y + Math.sin(i * 1.57) * 4, 3.4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = "#fff7ae"; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill();
  }
  for (const g of world.tufts) if (inView(g.x, g.y, 40)) {
    ctx.strokeStyle = g.dry ? "#c9a86a" : "#4c9440"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    const x = g.x - cam.x, y = g.y - cam.y;
    for (const o of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(x + o, y);
      ctx.quadraticCurveTo(x + o * 1.4, y - 10 * g.s, x + o * 1.9, y - 16 * g.s); ctx.stroke();
    }
  }
  for (const r of world.reeds) if (inView(r.x, r.y, 60)) {
    ctx.strokeStyle = "#3f7d4e"; ctx.lineWidth = 3; ctx.lineCap = "round";
    const x = r.x - cam.x, y = r.y - cam.y, sway = Math.sin(t * 1.8 + r.sway) * 3;
    for (const o of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(x + o, y); ctx.quadraticCurveTo(x + o + sway, y - 22 * r.s, x + o + sway * 1.6, y - 38 * r.s); ctx.stroke();
    }
    ellipse(ctx, x + sway * 1.6, y - 40 * r.s, 4, 8, "#8a6a42");
  }

  // Pickups.
  for (const p of world.pickups) {
    if (p.taken || !inView(p.x, p.y, 80)) continue;
    const x = p.x - cam.x, y = p.y - cam.y + Math.sin(t * 3 + p.bob) * 4;
    shadow(ctx, x, p.y - cam.y + 12, 13, 5);
    if (p.kind === "coin") {
      const sq = Math.abs(Math.cos(t * 4 + p.bob)) * 0.75 + 0.25;
      ellipse(ctx, x, y, 11 * sq, 11, "#f5c542");
      ellipse(ctx, x, y, 7 * sq, 7, "#ffd93d");
      ctx.fillStyle = "#b7950b"; ctx.font = "900 11px Trebuchet MS"; ctx.textAlign = "center";
      if (sq > 0.55) ctx.fillText("◆", x, y + 4);
    } else {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 30);
      glow.addColorStop(0, "rgba(255,150,200,0.7)"); glow.addColorStop(1, "rgba(255,150,200,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ff8fb8";
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + t * 0.8;
        ellipse(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 5, "#ff8fb8");
      }
      ellipse(ctx, x, y, 5, 5, "#fff3b0");
    }
  }

  // Everything with height, painter-sorted by y.
  const drawables = [];
  for (const tr of world.trees) if (inView(tr.x, tr.y, 160)) drawables.push({ y: tr.y, fn: () => drawTree(ctx, tr.x - cam.x, tr.y - cam.y, tr, t) });
  for (const r of world.rocks) if (inView(r.x, r.y, 120)) drawables.push({ y: r.y, fn: () => drawRock(ctx, r.x - cam.x, r.y - cam.y, r) });
  for (const c of world.cacti) if (inView(c.x, c.y, 120)) drawables.push({
    y: c.y, fn: () => {
      const x = c.x - cam.x, y = c.y - cam.y;
      shadow(ctx, x, y + 8, 20 * c.s, 7);
      ctx.strokeStyle = "#2e8b57"; ctx.lineCap = "round"; ctx.lineWidth = 15 * c.s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 52 * c.s); ctx.stroke();
      ctx.lineWidth = 10 * c.s;
      ctx.beginPath(); ctx.moveTo(x, y - 30 * c.s); ctx.lineTo(x - 20 * c.s, y - 30 * c.s); ctx.lineTo(x - 20 * c.s, y - 46 * c.s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 20 * c.s); ctx.lineTo(x + 19 * c.s, y - 20 * c.s); ctx.lineTo(x + 19 * c.s, y - 38 * c.s); ctx.stroke();
      ellipse(ctx, x, y - 56 * c.s, 6 * c.s, 6 * c.s, "#ff6b9d");
    },
  });
  for (const c of world.crystals) if (inView(c.x, c.y, 120)) drawables.push({
    y: c.y, fn: () => {
      const x = c.x - cam.x, y = c.y - cam.y;
      shadow(ctx, x, y + 8, 22 * c.s, 8);
      ctx.fillStyle = c.hue;
      for (const [o, h, w] of [[-13, 34, 11], [0, 52, 14], [14, 28, 10]]) {
        ctx.beginPath();
        ctx.moveTo(x + (o - w) * c.s, y + 6); ctx.lineTo(x + o * c.s, y - h * c.s);
        ctx.lineTo(x + (o + w) * c.s, y + 6); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath(); ctx.moveTo(x, y - 52 * c.s); ctx.lineTo(x + 6 * c.s, y); ctx.lineTo(x - 2 * c.s, y);
      ctx.closePath(); ctx.fill();
    },
  });
  if (inView(VILLAGE.x, VILLAGE.y, 700)) drawables.push({ y: VILLAGE.y + 330, fn: () => drawVillage(ctx, cam, t) });
  for (const lm of LANDMARKS) if (inView(lm.x, lm.y, 620)) drawables.push({ y: lm.y + 90, fn: () => drawLandmark(ctx, lm, cam, t, quest) });
  for (const n of npcs) if (inView(n.x, n.y, 160)) drawables.push({
    y: n.y, fn: () => drawPerson(ctx, n.x - cam.x, n.y - cam.y, {
      color: n.color, hat: n.hat, dir: player.x >= n.x ? 1 : -1, walk: t * 2 + n.x, name: n.name,
    }),
  });
  for (const h of horses) if (inView(h.x, h.y, 220)) drawables.push({ y: h.y + 10, fn: () => drawHorse(ctx, h.x - cam.x, h.y - cam.y, h, t) });
  for (const e of enemies) if (!e.dead && inView(e.x, e.y, 180)) drawables.push({ y: e.y, fn: () => drawEnemy(ctx, e.x - cam.x, e.y - cam.y, e, t) });
  drawables.push({
    y: player.y + 12, fn: () => {
      const px = player.x - cam.x, py = player.y - cam.y - (player.riding ? 44 : 0);
      if (player.hurtT > 0 && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      drawPerson(ctx, px, py, {
        color: "#2471a3", hat: "#7a4a16", dir: player.dir, walk: player.walkPhase,
        moving: player.moving && !player.riding, player: true, swing: player.swingT,
        name: null,
      });
      ctx.globalAlpha = 1;
    },
  });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  // Quest marker: a pillar of gold light + bouncing diamond.
  if (target) {
    const x = target.x - cam.x, y = target.y - cam.y;
    const grad = ctx.createLinearGradient(x, y - 330, x, y);
    grad.addColorStop(0, "rgba(255,214,90,0)"); grad.addColorStop(1, "rgba(255,214,90,0.34)");
    ctx.fillStyle = grad; ctx.fillRect(x - 17, y - 330, 34, 330);
    const by = y - 150 + Math.sin(t * 3.2) * 10;
    ctx.fillStyle = "#ffd93d";
    ctx.beginPath(); ctx.moveTo(x, by - 20); ctx.lineTo(x + 14, by); ctx.lineTo(x, by + 20); ctx.lineTo(x - 14, by);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.moveTo(x, by - 20); ctx.lineTo(x + 14, by); ctx.lineTo(x, by); ctx.closePath(); ctx.fill();
  }

  // Particles and floating text.
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ellipse(ctx, p.x - cam.x, p.y - cam.y, p.r, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  ctx.font = "900 17px Trebuchet MS"; ctx.textAlign = "center";
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillText(f.text, f.x - cam.x + 2, f.y - cam.y + 2);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x - cam.x, f.y - cam.y);
  }
  ctx.globalAlpha = 1;

  // Drifting cloud shadows.
  ctx.fillStyle = "rgba(30,50,40,0.10)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 1730 + t * 26) % (WORLD.w + 900)) - 450 - cam.x;
    const cy = ((i * 911) % WORLD.h) - cam.y;
    ellipse(ctx, cx, cy, 260, 90, "rgba(30,50,40,0.10)");
    ellipse(ctx, cx + 150, cy + 30, 180, 70, "rgba(30,50,40,0.08)");
  }
}

// Night falls gently; lamps and shards keep their glow.
export function drawDayNight(ctx, vw, vh, hour) {
  let dark = 0;
  if (hour >= 18.5) dark = Math.min(0.42, (hour - 18.5) / 3 * 0.42);
  else if (hour < 5.5) dark = 0.42;
  else if (hour < 7.5) dark = 0.42 * (1 - (hour - 5.5) / 2);
  if (dark > 0.01) {
    ctx.fillStyle = `rgba(16,22,64,${dark})`;
    ctx.fillRect(0, 0, vw, vh);
  }
  if (hour > 17 && hour < 19.5) {
    ctx.fillStyle = "rgba(255,140,60,0.10)";
    ctx.fillRect(0, 0, vw, vh);
  }
}

// ---------- maps ----------
function mapTerrain(ctx, x, y, w, h, step) {
  for (let gy = 0; gy < h; gy += step) {
    for (let gx = 0; gx < w; gx += step) {
      const wx = (gx / w) * WORLD.w, wy = (gy / h) * WORLD.h;
      ctx.fillStyle = BIOME_COLORS[biomeAt(wx, wy)][1];
      ctx.fillRect(x + gx, y + gy, step + 1, step + 1);
    }
  }
  ctx.strokeStyle = "#e8cc96"; ctx.lineCap = "round";
  for (const road of ROADS) {
    ctx.lineWidth = Math.max(1.6, w / 340);
    ctx.beginPath();
    road.forEach(([rx, ry], i) => {
      const px = x + (rx / WORLD.w) * w, py = y + (ry / WORLD.h) * h;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
}

export function drawMinimap(ctx, state, t) {
  const w = 196, h = 144;
  ctx.clearRect(0, 0, w, h);
  mapTerrain(ctx, 0, 0, w, h, 7);
  const px = (wx) => (wx / WORLD.w) * w, py = (wy) => (wy / WORLD.h) * h;
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.arc(px(VILLAGE.x), py(VILLAGE.y), 3.4, 0, TAU); ctx.fill();
  for (const lm of LANDMARKS) {
    if (!state.quest.discovered[lm.id]) continue;
    ctx.fillStyle = lm.shard && !state.quest.shards[lm.id] ? "#ffd93d" : "#ffffff";
    ctx.beginPath(); ctx.arc(px(lm.x), py(lm.y), 3, 0, TAU); ctx.fill();
  }
  if (state.target) {
    const tx = px(state.target.x), ty = py(state.target.y);
    ctx.strokeStyle = "#ffd93d"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx, ty, 6 + Math.sin(t * 4) * 2, 0, TAU); ctx.stroke();
  }
  const ax = px(state.player.x), ay = py(state.player.y);
  ctx.fillStyle = "#e74c3c";
  ctx.beginPath(); ctx.arc(ax, ay, 4.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.8; ctx.stroke();
}

export function drawFullMap(ctx, vw, vh, state, t) {
  ctx.fillStyle = "rgba(10,20,14,0.78)";
  ctx.fillRect(0, 0, vw, vh);
  const w = Math.min(vw - 90, (vh - 150) * (WORLD.w / WORLD.h));
  const h = w * (WORLD.h / WORLD.w);
  const x = (vw - w) / 2, y = (vh - h) / 2 + 26;
  roundRect(ctx, x - 18, y - 62, w + 36, h + 96, 20, "#f3e5c3");
  roundRect(ctx, x - 18, y - 62, w + 36, h + 96, 20, "rgba(0,0,0,0)");
  ctx.strokeStyle = "#a9743f"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - 18, y - 62, w + 36, h + 96, 20); ctx.stroke();
  ctx.fillStyle = "#5d4037"; ctx.textAlign = "center";
  ctx.font = "900 34px Trebuchet MS";
  ctx.fillText("🗺  EMBERVALE", vw / 2, y - 22);
  mapTerrain(ctx, x, y, w, h, 9);
  ctx.strokeStyle = "#a9743f"; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  const px = (wx) => x + (wx / WORLD.w) * w, py = (wy) => y + (wy / WORLD.h) * h;
  const label = (wx, wy, text, icon, color = "#4e342e") => {
    ctx.font = "900 17px Trebuchet MS"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(243,229,195,0.85)";
    const tw = ctx.measureText(`${icon} ${text}`).width + 12;
    roundRect(ctx, px(wx) - tw / 2, py(wy) - 13, tw, 24, 12, "rgba(243,229,195,0.88)");
    ctx.fillStyle = color;
    ctx.fillText(`${icon} ${text}`, px(wx), py(wy) + 5);
  };
  label(VILLAGE.x, VILLAGE.y, "Embervale", "🏠");
  const icons = { shrine: "🔔", tower: "🔥", mine: "💎", oasis: "🌴", ruins: "🏛", lighthouse: "🗼", lake: "🌊", altar: "👑" };
  for (const lm of LANDMARKS) {
    const known = state.quest.discovered[lm.id] ||
      (state.target && Math.hypot(state.target.x - lm.x, state.target.y - lm.y) < 4);
    if (known) {
      label(lm.x, lm.y, lm.name, icons[lm.kind] || "◆",
        lm.shard && !state.quest.shards[lm.id] ? "#9a6a00" : "#4e342e");
    } else {
      ctx.fillStyle = "rgba(93,64,55,0.75)";
      ctx.font = "900 20px Trebuchet MS"; ctx.textAlign = "center";
      ctx.fillText("?", px(lm.x), py(lm.y) + 7);
    }
  }
  if (state.target) {
    const tx = px(state.target.x), ty = py(state.target.y);
    ctx.strokeStyle = "#e8912d"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(tx, ty, 17 + Math.sin(t * 4) * 3, 0, TAU); ctx.stroke();
  }
  // Player arrow.
  const ax = px(state.player.x), ay = py(state.player.y);
  ctx.save(); ctx.translate(ax, ay);
  ctx.rotate(Math.atan2(state.player.vy, state.player.vx) || -Math.PI / 2);
  ctx.fillStyle = "#e74c3c";
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#5d4037"; ctx.font = "800 16px Trebuchet MS"; ctx.textAlign = "center";
  ctx.fillText("N ↑   ·   ◆ gold ring = quest   ·   ? = undiscovered   ·   M / Esc to close", vw / 2, y + h + 28);
}
