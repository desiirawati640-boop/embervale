// EMBERVALE world data: the vale's places, people, roads and quest text.
// Everything named here is original to this game.

export const WORLD = { w: 5200, h: 3800 };
export const VILLAGE = { x: 2600, y: 2050, name: "Embervale", sub: "the village of embers" };
export const SPAWN = { x: 2480, y: 2360 };
export const ALTAR = { x: 2600, y: 520, name: "Crown Altar", sub: "where the light returns" };
export const LAKE = { x: 1650, y: 2780, rx: 560, ry: 330 };

// Landmarks a traveller can discover. Five hold a Sun Shard; the oasis is
// a reward for curiosity alone.
export const LANDMARKS = [
  { id: "shrine", name: "Wind Shrine", sub: "bells that ring themselves", x: 720, y: 620, kind: "shrine", shard: true, biome: "snow" },
  { id: "tower", name: "Ember Tower", sub: "it never quite went out", x: 1420, y: 920, kind: "tower", shard: true, biome: "forest" },
  { id: "mine", name: "Crystal Mine", sub: "the hill hums at dusk", x: 4350, y: 820, kind: "mine", shard: true, biome: "hills" },
  { id: "oasis", name: "Oasis of Bells", sub: "water, shade, and a spare horse", x: 4450, y: 1850, kind: "oasis", shard: false, biome: "desert" },
  { id: "ruins", name: "Sunken Ruins", sub: "a city the marsh keeps", x: 3850, y: 2720, kind: "ruins", shard: true, biome: "marsh" },
  { id: "lighthouse", name: "Tidewatch Lighthouse", sub: "last light before the sea", x: 880, y: 3180, kind: "lighthouse", shard: true, biome: "coast" },
  { id: "lake", name: "Lake Mirren", sub: "still as held breath", x: 1650, y: 2780, kind: "lake", shard: false, biome: "meadow" },
  { id: "altar", name: ALTAR.name, sub: ALTAR.sub, x: ALTAR.x, y: ALTAR.y, kind: "altar", shard: false, biome: "meadow" },
];

// Dirt roads: the routes a player can choose to follow (or ignore).
export const ROADS = [
  [[2600, 2050], [2150, 1750], [1700, 1350], [1420, 980]],                 // village -> Ember Tower
  [[1420, 920], [1080, 760], [760, 650]],                                  // tower -> Wind Shrine
  [[2600, 2050], [3050, 1500], [3450, 1050], [4350, 860]],                 // village -> Crystal Mine
  [[2600, 2050], [3300, 1950], [3950, 1900], [4450, 1850]],                // village -> Oasis
  [[4450, 1850], [4200, 2300], [3900, 2680]],                              // oasis -> Ruins
  [[2600, 2050], [3050, 2450], [3500, 2620], [3850, 2720]],                // village -> Ruins
  [[2600, 2050], [2200, 2500], [2120, 3060], [1500, 3260], [950, 3180]],                 // village -> Lighthouse
  [[2600, 2050], [2600, 1400], [2600, 900], [2600, 560]],                  // village -> Crown Altar
  [[2600, 2050], [2250, 2300], [1950, 2550]],                              // village -> Lake Mirren shore
];

// Villagers with something to say (and one side quest between them).
export const NPCS = [
  { id: "mira", name: "Elder Mira", role: "elder", x: 2520, y: 2240, color: "#8e44ad", hat: "#f5d76e" },
  { id: "bram", name: "Bram", role: "blacksmith", x: 2380, y: 2140, color: "#b3541e", hat: "#5d4037" },
  { id: "sana", name: "Sana", role: "herbalist", x: 2840, y: 2180, color: "#1e8449", hat: "#f9e79f" },
  { id: "pip", name: "Pip", role: "fisher", x: 2080, y: 2380, color: "#2471a3", hat: "#f5b041" },
  { id: "wren", name: "Wren", role: "scout", x: 3180, y: 1420, color: "#6c3483", hat: "#2e4053" },
];

// Houses of Embervale village (x, y, roof colour, w, h).
export const HOUSES = [
  [2320, 1880, "#c0392b", 150, 110], [2620, 1820, "#7d3c98", 170, 120],
  [2920, 1900, "#2874a6", 150, 110], [2280, 2220, "#b7950b", 140, 105],
  [2960, 2260, "#1e8449", 155, 110], [2620, 2400, "#a04000", 145, 105],
  [2380, 1980, "#935116", 120, 95], [2880, 2050, "#6c3483", 125, 95],
];

// Where the vale's wild things prowl: [kind, x, y] around each landmark.
export const ENEMY_SPAWNS = [
  ["wolf", 900, 820], ["wolf", 560, 860], ["slime", 1150, 700],
  ["slime", 1250, 1150], ["slime", 1650, 760], ["wolf", 1300, 1250],
  ["skeleton", 4200, 700], ["skeleton", 4500, 980], ["slime", 4050, 1050],
  ["scorpion", 4250, 1650], ["scorpion", 4650, 2050], ["wolf", 3650, 2050],
  ["skeleton", 3700, 2550], ["skeleton", 4020, 2880], ["slime", 3600, 2900],
  ["crab", 700, 3350], ["crab", 1080, 3050], ["slime", 1200, 3300],
  ["wolf", 2600, 1050], ["slime", 2900, 800], ["wolf", 2250, 750],
  ["slime", 3300, 2300], ["wolf", 1900, 1650], ["slime", 3100, 2850],
];

export const ENEMY_TYPES = {
  slime:    { hp: 3, speed: 78,  dmg: 1, r: 24, color: "#58d68d", name: "Meadow Slime" },
  wolf:     { hp: 4, speed: 168, dmg: 1, r: 26, color: "#808b96", name: "Vale Wolf" },
  skeleton: { hp: 6, speed: 105, dmg: 1, r: 25, color: "#eaeded", name: "Ruins Skeleton" },
  crab:     { hp: 4, speed: 92,  dmg: 1, r: 26, color: "#e67e22", name: "Tide Crab" },
  scorpion: { hp: 5, speed: 128, dmg: 1, r: 25, color: "#b7950b", name: "Dune Scorpion" },
};

// The main quest, stage by stage. `target` is resolved by quests.js.
export const QUEST_STAGES = [
  { title: "A Vale in Shadow", text: "Speak with Elder Mira in Embervale village.", target: "mira" },
  { title: "Five Scattered Shards", text: "Recover the Sun Shards from the Wind Shrine, Ember Tower, Crystal Mine, Sunken Ruins and Tidewatch Lighthouse. Follow the gold marker — or wander; the vale rewards both.", target: "shard" },
  { title: "What the Elder Knows", text: "Return to Elder Mira with all five shards.", target: "mira" },
  { title: "Light the Crown Altar", text: "Carry the shards north to the Crown Altar and set them in the stone.", target: "altar" },
  { title: "The Crown Shines Again", text: "Embervale is whole. The vale is yours to wander.", target: null },
];

export const DIALOG = {
  miraIntro: [
    "You came. Good. Look at the lamps, child — they burn, but they do not warm. The Sunken Crown broke last winter, and its light went out of the vale.",
    "Five shards fell: to the Wind Shrine in the snow, the Ember Tower in the pines, the Crystal Mine, the Sunken Ruins, and Tidewatch Lighthouse by the sea.",
    "Take my old sword. Ride Bramble from the stable if the road looks long — press E beside her. Bring me the shards, and we will light the Crown Altar together.",
  ],
  miraWaiting: ["The shards hum when you near them, child. Trust the gold marker — and your feet. The roads are kind; the wilds are honest."],
  miraShards: [
    "Five. Five! Feel that? The vale is holding its breath.",
    "North, now — the Crown Altar above the village. Set the shards in the stone and let the light remember its shape.",
  ],
  miraDone: ["Warm lamps again. You did that. Wander as long as you like — Embervale keeps its heroes fed."],
  bram: ["Mind the wolves past the pines. Swing with a click, and don't be proud — a heart from a slime has saved better heroes than us."],
  sanaAsk: ["Moonpetals! Six of them, pink as dawn, scattered through the meadows. Bring me six and I'll brew you a tonic that mends more than skin."],
  sanaWaiting: ["Pink petals, soft glow. Meadows and lakeshores, mostly. Six, mind."],
  sanaDone: ["Six perfect moonpetals. Drink deep, hero — the vale thanks you. (+2 hearts, full heal)"],
  pip: ["Lake Mirren's calm today. Crabs down at Tidewatch aren't. Mind your toes near the lighthouse, eh?"],
  wren: ["Scout's report: the mine road is clear, the oasis horse is friendly, and something bony rattles in the ruins. Choose your route like it matters — it does."],
};
