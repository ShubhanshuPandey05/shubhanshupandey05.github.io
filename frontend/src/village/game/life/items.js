/*
 * Everything the player can catch, grow, gather, cook, buy, build and be asked for, with
 * prices in yen. The numbers are tuned so a visit of ten or fifteen minutes is enough to
 * catch a few fish, grow a bed of radishes and build a bench, and the rarer things
 * (the golden koi, a cabin, every kind of fish) give a reason to come back.
 */

// Fish. where: river, pond, lake (and 'stream', the river north of the village up the
// mountain). weight: how often it bites, against the others in that water. size: cm.
// pull: how hard it fights (0..1). window: seconds you have to hook it after the bite.
export const FISH = [
    { id: 'funa', name: 'Crucian carp', jp: 'Funa', where: ['pond', 'river'], weight: 10, size: [12, 30], price: 120, pull: 0.3, window: 1.4, back: '#6f7a4a', belly: '#d8cf9a', fin: '#5c6440', note: 'The first fish most children in the valley catch.' },
    { id: 'oikawa', name: 'Pale chub', jp: 'Oikawa', where: ['river', 'stream'], weight: 10, size: [10, 18], price: 90, pull: 0.25, window: 1.3, back: '#7e95a8', belly: '#eef0ec', fin: '#d36b4f', note: 'Quick and silver, with orange fins in summer.' },
    { id: 'ayu', name: 'Sweetfish', jp: 'Ayu', where: ['river'], weight: 5, size: [15, 30], price: 380, pull: 0.5, window: 1.1, back: '#8a8f6a', belly: '#f2efd8', fin: '#e0c25a', note: 'Smells of watermelon, people say. Best grilled with salt.' },
    { id: 'yamame', name: 'Cherry salmon', jp: 'Yamame', where: ['river', 'stream'], weight: 4, size: [18, 35], price: 450, pull: 0.6, window: 1.0, back: '#6b6f5c', belly: '#f0e6dc', fin: '#c98a7a', spots: '#3d3f36', note: 'Dark marks along its side like thumbprints.' },
    { id: 'iwana', name: 'White-spotted char', jp: 'Iwana', where: ['stream'], weight: 3, size: [20, 45], price: 800, pull: 0.7, window: 0.9, back: '#5a6650', belly: '#e8d9b8', fin: '#e0a060', spots: '#f4f0e0', note: 'Lives in the cold water up the mountain.' },
    { id: 'koi', name: 'Common carp', jp: 'Magoi', where: ['lake', 'pond'], weight: 5, size: [30, 80], price: 500, pull: 0.75, window: 1.2, back: '#4b4a3a', belly: '#c9b98a', fin: '#5a5040', note: 'Old, patient and strong. It will test your line.' },
    { id: 'namazu', name: 'Catfish', jp: 'Namazu', where: ['lake', 'pond'], weight: 4, rain: 3, size: [30, 70], price: 420, pull: 0.65, window: 1.1, back: '#3f3a33', belly: '#b9ad94', fin: '#3a352f', whiskers: true, note: 'Bites best when it rains.' },
    { id: 'wakasagi', name: 'Pond smelt', jp: 'Wakasagi', where: ['lake'], weight: 10, size: [8, 14], price: 60, pull: 0.15, window: 1.5, back: '#a8b6b4', belly: '#f2f4ee', fin: '#cfd6d0', note: 'Small and many. Lovely fried.' },
    { id: 'bass', name: 'Black bass', jp: 'Burakku basu', where: ['lake'], weight: 7, size: [25, 55], price: 260, pull: 0.6, window: 1.1, back: '#4c5a36', belly: '#d9d7b0', fin: '#46502f', spots: '#2f3a24', note: 'Not from here, but it has made itself at home.' },
    { id: 'bluegill', name: 'Bluegill', jp: 'Burūgiru', where: ['pond', 'lake'], weight: 8, size: [10, 22], price: 80, pull: 0.3, window: 1.3, back: '#5d6a72', belly: '#e6c27a', fin: '#4a5560', note: 'A dark ear flap and a sunny belly.' },
    { id: 'dojo', name: 'Pond loach', jp: 'Dojō', where: ['pond'], weight: 6, size: [10, 18], price: 70, pull: 0.2, window: 1.4, back: '#8a7a55', belly: '#c9b88a', fin: '#7a6a48', whiskers: true, long: true, note: 'Wriggles in the mud of the ponds and paddies.' },
    { id: 'unagi', name: 'Japanese eel', jp: 'Unagi', where: ['river', 'lake'], weight: 1, rain: 4, size: [40, 90], price: 1500, pull: 0.8, window: 0.9, back: '#3a3d30', belly: '#cfc7a2', fin: '#33362a', long: true, note: 'Rare, and slippery to the very end.' },
    { id: 'raigyo', name: 'Snakehead', jp: 'Raigyo', where: ['pond'], weight: 1, size: [40, 80], price: 900, pull: 0.85, window: 0.9, back: '#4e4a3c', belly: '#bdb49a', fin: '#444033', spots: '#26241c', long: true, note: 'Lurks under the lily pads. Strong as a rope.' },
    { id: 'ogon', name: 'Golden koi', jp: 'Ōgon', where: ['pond'], weight: 0.25, pond: 'Lily pond', size: [50, 90], price: 5000, pull: 0.95, window: 0.8, back: '#f2b630', belly: '#ffe7a0', fin: '#f6c85a', shiny: true, note: 'The legend of Lily pond. Some say it grants a wish.' },
];

// Things that come up on the hook now and then instead of a fish.
export const JUNK = [
    { id: 'geta', name: 'Old wooden sandal', price: 5, color: '#8a6a45' },
    { id: 'bottle', name: 'Empty ramune bottle', price: 10, color: '#8fd0c8' },
];

// Vegetables and flowers for the garden. grow: seconds from planting to ripe, when watered.
export const CROPS = [
    { id: 'daikon', name: 'Daikon', seed: 30, grow: 75, price: 110, yield: 2, color: '#f4f1e6', leaf: '#5aa63c', note: 'A long white radish. Quick to grow.' },
    { id: 'cabbage', name: 'Cabbage', many: 'Cabbages', seed: 40, grow: 110, price: 170, yield: 1, color: '#b9d98a', leaf: '#7fb35a', note: 'Round and crisp.' },
    { id: 'strawberry', name: 'Strawberries', one: 'Strawberry', seed: 70, grow: 150, price: 120, yield: 3, color: '#e0323a', leaf: '#4f9a3a', note: 'White flowers first, then the berries.' },
    { id: 'tomato', name: 'Tomatoes', one: 'Tomato', seed: 50, grow: 140, price: 90, yield: 3, color: '#e8452c', leaf: '#4c8f34', note: 'Tied to a bamboo cane as they climb.' },
    { id: 'eggplant', name: 'Eggplant', many: 'Eggplants', seed: 50, grow: 150, price: 95, yield: 3, color: '#4b2a5e', leaf: '#4a8a3a', note: 'Nasu: glossy and purple.' },
    { id: 'corn', name: 'Corn', seed: 45, grow: 170, price: 130, yield: 2, color: '#f2c94c', leaf: '#5d9c3a', note: 'Grows taller than you.' },
    { id: 'satsuma', name: 'Sweet potato', many: 'Sweet potatoes', seed: 60, grow: 190, price: 110, yield: 3, color: '#a8324a', leaf: '#559a3f', note: 'Dug up from under the vines.' },
    { id: 'pumpkin', name: 'Pumpkin', many: 'Pumpkins', seed: 80, grow: 230, price: 420, yield: 1, color: '#e8852a', leaf: '#4e8f38', note: 'Takes its time. Worth the wait.' },
    { id: 'sunflower', name: 'Sunflower', many: 'Sunflowers', seed: 30, grow: 120, price: 140, yield: 1, color: '#f7c531', leaf: '#5a9a36', note: 'Turns to the sun. The shrine keeper loves them.' },
];

// Wild things to find and pick. They grow back a few minutes after.
export const FORAGE = [
    { id: 'shiitake', name: 'Shiitake', price: 60, color: '#8a5a3a', note: 'Found at the foot of the broadleaf trees.' },
    { id: 'matsutake', name: 'Matsutake', price: 400, color: '#d9c7a4', note: 'Rare: hides under the cedars up the slopes.' },
    { id: 'berries', name: 'Wild berries', one: 'Wild berry', price: 45, color: '#c4283a', note: 'On the bushes at the edges of the fields.' },
    { id: 'fuki', name: 'Butterbur shoots', one: 'Butterbur shoot', price: 70, color: '#b9d77a', note: 'Fuki no tō: the first green by the water.' },
];

// Wood and stone, for building; rice, from the market, for cooking.
export const MATERIALS = [
    { id: 'wood', name: 'Wood', price: 25, buy: 50, color: '#9a6a3e', note: 'Chop any tree for it, or buy it at the market.' },
    { id: 'stone', name: 'Stone', price: 30, buy: 60, color: '#9a9a92', note: 'Break it off a boulder, or buy it at the market.' },
    { id: 'rice', name: 'Rice', price: 20, buy: 40, color: '#f4f0e4', note: 'From Mei’s paddies, sold at the market.' },
];

// Dishes. need: [what, how many]; 'fish' means any fish, 'veg' any vegetable.
export const DISHES = [
    { id: 'yakizakana', name: 'Grilled fish', need: [['fish', 1]], price: 320, color: '#c98a4a', note: 'Salt, fire and patience. Uses the smallest fish you have.' },
    { id: 'onigiri', name: 'Onigiri', need: [['rice', 2]], price: 140, color: '#f6f3ea', note: 'Rice balls wrapped in seaweed.' },
    { id: 'misosoup', name: 'Miso soup', need: [['daikon', 1], ['shiitake', 1]], price: 380, color: '#b9874a', note: 'With radish and mushrooms.' },
    { id: 'salad', name: 'Garden salad', need: [['tomato', 1], ['cabbage', 1]], price: 420, color: '#7fb35a', note: 'Picked this morning.' },
    { id: 'tempura', name: 'Vegetable tempura', need: [['satsuma', 1], ['eggplant', 1]], price: 520, color: '#e9c46a', note: 'Light and crackling.' },
    { id: 'yakimorokoshi', name: 'Grilled corn', need: [['corn', 1]], price: 260, color: '#e2b13c', note: 'Brushed with soy sauce over the coals.' },
    { id: 'nimono', name: 'Simmered pumpkin', need: [['pumpkin', 1]], price: 700, color: '#e08a2e', note: 'Soft, sweet and warming.' },
    { id: 'daifuku', name: 'Strawberry daifuku', need: [['strawberry', 2], ['rice', 1]], price: 480, color: '#fbe4e4', note: 'A berry hidden in sweet rice.' },
    { id: 'nabe', name: 'Hot pot', need: [['fish', 1], ['cabbage', 1], ['daikon', 1]], price: 900, color: '#c2673a', note: 'Everyone around one pot.' },
    { id: 'unadon', name: 'Eel rice bowl', need: [['unagi', 1], ['rice', 1]], price: 2800, color: '#8a4a26', note: 'The finest meal in the valley.' },
];

// Fishing rods, the watering can and the garden: what the market sells to make the work go further.
export const UPGRADES = [
    { id: 'rod2', name: 'Carbon rod', price: 1800, needs: null, note: 'The line strains a third more slowly, and casts farther.' },
    { id: 'rod3', name: 'Master’s rod', price: 6000, needs: 'rod2', note: 'Half the strain, and rare fish bite more often.' },
    { id: 'can2', name: 'Big watering can', price: 900, needs: null, note: 'Waters the beds on either side as well.' },
];

// What can be built, with what. size: footprint, metres (x across, z deep). seat: where to sit.
export const BUILDS = [
    { id: 'fence', name: 'Fence', cost: { wood: 2 }, size: [2.2, 0.4], note: 'A run of split-bamboo fence.' },
    { id: 'bench', name: 'Bench', cost: { wood: 3 }, size: [1.8, 0.7], seat: { x: 0, z: 0.05, y: 0.45 }, note: 'Somewhere to sit and look.' },
    { id: 'campfire', name: 'Campfire', cost: { wood: 3, stone: 2 }, size: [1.6, 1.6], cook: true, note: 'Cook your catch here.' },
    { id: 'planter', name: 'Flower box', cost: { wood: 2, coins: 60 }, size: [1.4, 0.6], note: 'Bright flowers in a cedar box.' },
    { id: 'lantern', name: 'Stone lantern', cost: { stone: 4 }, size: [0.9, 0.9], note: 'A tōrō, lit from within.' },
    { id: 'scarecrow', name: 'Scarecrow', cost: { wood: 3, coins: 40 }, size: [0.8, 0.5], note: 'A kakashi to watch the beds.' },
    { id: 'mat', name: 'Picnic mat', cost: { coins: 120 }, size: [2.0, 1.6], note: 'A picnic basket on a checked cloth.' },
    { id: 'birdhouse', name: 'Bird box', cost: { wood: 2 }, size: [0.5, 0.5], note: 'A little house on a pole.' },
    { id: 'stones', name: 'Stepping stones', cost: { stone: 2 }, size: [1.0, 2.2], walk: true, note: 'A path across the grass.' },
    { id: 'lanterns', name: 'Paper lanterns', cost: { wood: 3, coins: 150 }, size: [3.4, 0.5], note: 'Red chōchin on a line.' },
    { id: 'sprinkler', name: 'Sprinkler', cost: { stone: 1, coins: 600 }, size: [0.5, 0.5], note: 'Waters every garden bed near it.' },
    { id: 'koinobori', name: 'Carp streamers', cost: { wood: 4, coins: 300 }, size: [0.8, 0.8], note: 'Koinobori that swim in the wind.' },
    { id: 'torii', name: 'Small torii', cost: { wood: 6, coins: 400 }, size: [2.6, 0.6], note: 'A gate of your own.' },
    { id: 'cabin', name: 'Cabin', cost: { wood: 8, stone: 4, coins: 300 }, stages: [{ wood: 8, stone: 4 }, { wood: 8 }, { wood: 6, stone: 4 }], size: [4.4, 3.8], note: 'Built in three goes: frame, walls, roof.' },
];

// The garden: beds to the west of Shubhanshu's house. The first six are ready; the rest are
// overgrown until cleared.
export const GARDEN = { x: -49.5, z: 12.5, cols: 4, rows: 3, bed: 1.7, gap: 1.0, open: 6, clear: 300 };

// What a visitor starts with.
export const START = { coins: 500, bag: { 'seed:daikon': 3, 'seed:sunflower': 1 } };

// The villagers' requests, drawn three at a time. want: [what, how many]; 'fish' any fish.
export const REQUESTS = [
    { who: 'Mei', want: [['daikon', 2]], reward: 450, text: 'Two daikon for tonight’s oden, please.' },
    { who: 'Haru', want: [['fish', 3]], reward: 600, text: 'Any three fish for the grill. I’ll share.' },
    { who: 'Shino', want: [['sunflower', 1]], reward: 320, text: 'A sunflower for the shrine.' },
    { who: 'Aiko', want: [['strawberry', 2]], reward: 420, text: 'Strawberries for my little brother.' },
    { who: 'Rin', want: [['wood', 6]], reward: 380, text: 'Wood to mend the shed roof.' },
    { who: 'Shino', want: [['stone', 5]], reward: 400, text: 'Stones for the lantern path.' },
    { who: 'Haru', want: [['yakizakana', 1]], reward: 520, text: 'Grilled fish. Mine always burns.' },
    { who: 'Mei', want: [['pumpkin', 1]], reward: 780, text: 'A pumpkin for the harvest festival.' },
    { who: 'Aiko', want: [['shiitake', 2]], reward: 300, text: 'Mushrooms for miso soup.' },
    { who: 'Rin', want: [['namazu', 1]], reward: 900, text: 'A catfish. I have never seen one up close!' },
    { who: 'Haru', want: [['ayu', 1]], reward: 650, text: 'A sweetfish, if the river gives one.' },
    { who: 'Mei', want: [['onigiri', 2]], reward: 420, text: 'Onigiri for the field workers.' },
    { who: 'Aiko', want: [['berries', 3]], reward: 260, text: 'Wild berries for jam.' },
    { who: 'Rin', want: [['corn', 2]], reward: 420, text: 'Corn for the festival stall.' },
    { who: 'Shino', want: [['misosoup', 1]], reward: 600, text: 'Something warm. It’s cold up at the shrine.' },
    { who: 'Haru', want: [['koi', 1]], reward: 1000, text: 'A big carp. A real fighter.' },
    { who: 'Mei', want: [['tomato', 3]], reward: 380, text: 'Tomatoes for a summer salad.' },
    { who: 'Aiko', want: [['eggplant', 2]], reward: 360, text: 'Eggplant, grilled with miso. Yum.' },
    { who: 'Rin', want: [['satsuma', 2]], reward: 420, text: 'Sweet potatoes to roast in the leaves.' },
    { who: 'Shino', want: [['fuki', 2]], reward: 300, text: 'Butterbur shoots, the first taste of spring.' },
];

// ------------------------------------------------------------------ looking things up

const byId = new Map();
for (const f of FISH) byId.set(f.id, { ...f, kind: 'fish' });
for (const j of JUNK) byId.set(j.id, { ...j, kind: 'junk' });
for (const c of CROPS) {
    byId.set(c.id, { ...c, kind: 'crop' });
    byId.set(`seed:${c.id}`, { id: `seed:${c.id}`, crop: c.id, name: `${c.name} seeds`, kind: 'seed', price: Math.round(c.seed * 0.5), buy: c.seed, color: c.color, note: `Plant in a garden bed. Ready in about ${Math.round(c.grow / 60) || 1} min, if watered.` });
}
for (const f of FORAGE) byId.set(f.id, { ...f, kind: 'forage' });
for (const m of MATERIALS) byId.set(m.id, { ...m, kind: 'material' });
for (const d of DISHES) byId.set(d.id, { ...d, kind: 'dish' });

export const item = (id) => byId.get(id) || null;
export const itemName = (id) => item(id)?.name || id;
// The name for `n` of something: "1 tomato", "3 sweet potatoes", "2 daikon".
export const nameFor = (id, n) => {
    const it = item(id);
    return (n === 1 ? it?.one : it?.many) || it?.name || id;
};
export const amount = (id, n) => `${n} ${nameFor(id, n).toLowerCase()}`;
export const fishById = (id) => FISH.find((f) => f.id === id) || null;
export const cropById = (id) => CROPS.find((c) => c.id === id) || null;
export const buildById = (id) => BUILDS.find((b) => b.id === id) || null;
export const dishById = (id) => DISHES.find((d) => d.id === id) || null;

// What an item sells for at the market.
export const sellPrice = (id) => Math.max(1, Math.round(item(id)?.price || 0));

// Order in the bag and the market: fish, then crops, forage, dishes, materials, seeds.
const ORDER = { fish: 0, junk: 1, crop: 2, forage: 3, dish: 4, material: 5, seed: 6 };
export const sortIds = (ids) => ids.slice().sort((a, b) => (ORDER[item(a)?.kind] ?? 9) - (ORDER[item(b)?.kind] ?? 9) || itemName(a).localeCompare(itemName(b)));

// Does `id` count as `what` in a recipe or a request ('fish': any fish; 'veg': any vegetable)?
export const counts = (id, what) => {
    if (id === what) return true;
    const it = item(id);
    if (!it) return false;
    if (what === 'fish') return it.kind === 'fish';
    if (what === 'veg') return it.kind === 'crop' && it.id !== 'sunflower';
    return false;
};

// Formats yen the way the stall's sign would: ¥1,200.
export const yen = (n) => `¥${Math.round(n).toLocaleString('en-US')}`;
