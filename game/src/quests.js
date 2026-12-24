// EMBERVALE quests: the shard hunt, Sana's moonpetals, and who says what.

import { LANDMARKS, NPCS, ALTAR, QUEST_STAGES, DIALOG } from "./config.js";

export function newQuestState() {
  return {
    stage: 0,               // index into QUEST_STAGES
    shards: {},             // landmark id -> taken
    petals: 0,
    sanaStage: 0,           // 0 not asked, 1 gathering, 2 done
    discovered: { village: true },
    coins: 0,
    kills: 0,
    startedAt: 0,
  };
}

export function shardCount(q) {
  return Object.keys(q.shards).filter((k) => q.shards[k]).length;
}

// Where the gold marker points right now (nearest shard when hunting).
export function questTarget(q, player) {
  const stage = QUEST_STAGES[q.stage];
  if (!stage || !stage.target) return null;
  if (stage.target === "mira") {
    const mira = NPCS.find((n) => n.id === "mira");
    return { x: mira.x, y: mira.y, label: "Elder Mira" };
  }
  if (stage.target === "altar") return { x: ALTAR.x, y: ALTAR.y, label: "Crown Altar" };
  let best = null, bestD = Infinity;
  for (const lm of LANDMARKS) {
    if (!lm.shard || q.shards[lm.id]) continue;
    const d = Math.hypot(lm.x - player.x, lm.y - player.y);
    if (d < bestD) { bestD = d; best = lm; }
  }
  return best ? { x: best.x, y: best.y, label: best.name } : null;
}

// What an NPC says, and what changes because you talked. Returns
// { lines, onDone } — main.js plays the lines, then runs onDone.
export function talkTo(q, npc, game) {
  switch (npc.id) {
    case "mira":
      if (q.stage === 0) return { lines: DIALOG.miraIntro, onDone: () => game.advanceQuest(1) };
      if (q.stage === 1) return { lines: DIALOG.miraWaiting };
      if (q.stage === 2) return { lines: DIALOG.miraShards, onDone: () => game.advanceQuest(3) };
      return { lines: DIALOG.miraDone };
    case "sana":
      if (q.sanaStage === 0) return { lines: DIALOG.sanaAsk, onDone: () => { q.sanaStage = 1; game.toast("Side quest: gather 6 moonpetals 🌸"); } };
      if (q.sanaStage === 1 && q.petals >= 6) {
        return { lines: DIALOG.sanaDone, onDone: () => { q.sanaStage = 2; game.rewardSana(); } };
      }
      if (q.sanaStage === 1) return { lines: [`${DIALOG.sanaWaiting[0]} You have ${q.petals} of 6.`] };
      return { lines: ["The tonic's working, I can tell. Mind the marsh, hero."] };
    case "bram": return { lines: DIALOG.bram };
    case "pip": return { lines: DIALOG.pip };
    case "wren": return { lines: DIALOG.wren };
    default: return { lines: ["Fine day in the vale."] };
  }
}
