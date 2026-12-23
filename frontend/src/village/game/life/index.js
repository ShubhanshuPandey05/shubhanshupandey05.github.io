import { TASKS } from '../quests';
import { BUILDS, CROPS, GARDEN, MATERIALS, REQUESTS, START, UPGRADES, counts, cropById, dishById, item, nameFor, sellPrice, yen } from './items';
import { lifeStore } from './store';
import { Sfx } from './sfx';
import { Body } from './body';
import { Garden, newPlot } from './garden';
import { Building } from './building';
import { Gather } from './gather';
import { Places } from './places';
import { Fishing, findSpot } from './fishing';
import { Dance, Doing, wantsMove } from './tasks';

/*
 * Village life: things to do in the valley besides looking around. Fish in the river, the
 * ponds and the lake; grow vegetables in a garden; chop wood and break stone; forage;
 * build benches, lanterns, a campfire and a cabin; cook at the kamado; sell at the farm
 * stand on the square and help the villagers with their requests; sit on a bench, dance.
 *
 * The game asks this layer three things each frame (see Game.step): update() to run what
 * the player is doing, choose() to offer what's in reach in place of the game's own
 * prompt, and act() when E is pressed. Everything is kept in this browser.
 */

const KEY = 'village_life_v1';

export const LIFE_TASKS = [
    { id: 'lifefish', group: 'Village life', title: 'Catch a fish', hint: 'Walk up to the river, a pond or the lake and press E to cast. Hook it when the bobber dips; reel while it rests.' },
    { id: 'lifefishkinds', group: 'Village life', title: 'Catch five kinds of fish', hint: 'Different fish live in the mountain stream, the river, the ponds and the lake. Some bite only in the rain.', goal: 5 },
    { id: 'lifekoi', group: 'Village life', title: 'Land the golden koi', hint: 'The legend of Lily pond, north-west of the square. A better rod helps.' },
    { id: 'lifegrow', group: 'Village life', title: 'Harvest ten vegetables', hint: 'Your garden is west of Shubhanshu’s house. Plant, water, wait, harvest.', goal: 10 },
    { id: 'lifewood', group: 'Village life', title: 'Chop ten pieces of wood', hint: 'Any broadleaf tree or cedar (the cherries are left alone).', goal: 10 },
    { id: 'lifestone', group: 'Village life', title: 'Break off five stones', hint: 'The big boulders around the valley.', goal: 5 },
    { id: 'lifeforage', group: 'Village life', title: 'Forage five wild things', hint: 'Mushrooms under the trees, berries on the bushes, butterbur by the water. Look for the glints.', goal: 5 },
    { id: 'lifebuild', group: 'Village life', title: 'Build three things', hint: 'Press B (or the hammer button) to build benches, lanterns, a campfire and more.', goal: 3 },
    { id: 'lifecabin', group: 'Village life', title: 'Build a cabin', hint: 'Put up its frame in build mode, then the walls and the roof.' },
    { id: 'lifecook', group: 'Village life', title: 'Cook a meal', hint: 'At the kamado stove by the garden, or a campfire you build.' },
    { id: 'lifesell', group: 'Village life', title: 'Earn ¥5,000 at the market', hint: 'The farm stand on the north side of the square buys anything.', goal: 5000 },
    { id: 'liferequest', group: 'Village life', title: 'Help three villagers', hint: 'The request board beside the farm stand.', goal: 3 },
    { id: 'lifesit', group: 'Village life', title: 'Sit and take in the view', hint: 'The bench on the square, the log by the garden, or a bench you build.' },
    { id: 'lifedance', group: 'Village life', title: 'Dance', hint: 'Press G (or the dance button) anywhere.' },
];
for (const t of LIFE_TASKS) if (!TASKS.some((x) => x.id === t.id)) TASKS.push(t);

const PLOTS = GARDEN.cols * GARDEN.rows;

const fresh = () => ({
    v: 1,
    coins: START.coins,
    bag: { ...START.bag },
    log: {},
    plots: Array.from({ length: PLOTS }, (_, i) => newPlot(i)),
    built: [],
    requests: [],
    stats: {},
    upgrades: {},
    lastBuild: 'bench',
    earned: 0,
});

const load = () => {
    const base = fresh();
    try {
        const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (raw && raw.v === 1) {
            const s = { ...base, ...raw, bag: raw.bag || {}, log: raw.log || {}, stats: raw.stats || {}, upgrades: raw.upgrades || {}, built: Array.isArray(raw.built) ? raw.built : [], requests: Array.isArray(raw.requests) ? raw.requests : [] };
            s.plots = Array.from({ length: PLOTS }, (_, i) => ({ ...newPlot(i), ...(raw.plots?.[i] || {}) }));
            s.coins = Number.isFinite(s.coins) ? s.coins : START.coins;
            return s;
        }
    } catch {
        /* a fresh start */
    }
    return base;
};

const KEYS_OFF = /^(INPUT|TEXTAREA|SELECT)$/;

export class Life {
    constructor(game) {
        this.game = game;
        this.store = lifeStore;
        this.sfx = new Sfx(game);
        this.state = load();
        this.task = null;
        this.frozen = false;
        this.keys = [];
        this.feedKey = 0;
        this.spot = null;
        this.spotT = 0;
        this.saveT = null;
        this.body = new Body(this);
        this.garden = new Garden(this);
        this.building = new Building(this);
        this.gather = new Gather(this);
        this.places = new Places(this);
        this.garden.tick();
        this.refillRequests();
        this.onKey = (e) => {
            const input = this.game.input;
            if (!input?.enabled || e.repeat) return;
            if (e.target && (e.target.isContentEditable || KEYS_OFF.test(e.target.tagName))) return;
            // Tab picks the next thing to build, rather than moving the focus to a button.
            if (e.code === 'Tab' && this.building?.active) e.preventDefault();
            this.keys.push(e.code);
        };
        window.addEventListener('keydown', this.onKey);
        this.onHide = () => {
            if (document.hidden) this.save();
        };
        document.addEventListener('visibilitychange', this.onHide);
        window.addEventListener('pagehide', this.onHide);
        this.publish();
        this.store.set({ ready: true });
        if (typeof window !== 'undefined' && /[?&]debug/.test(window.location.search)) window.__villageLife = this;
    }

    get quests() {
        return this.game.quests;
    }

    // ------------------------------------------------------------------ the bag and the purse

    count(id) {
        return this.state.bag[id] || 0;
    }

    give(id, n = 1, quiet = false) {
        if (n <= 0) return;
        this.state.bag[id] = this.count(id) + n;
        if (!quiet) this.feed(`+${n} ${nameFor(id, n)}`, item(id)?.kind === 'fish' ? 'blue' : 'green', id);
        this.changed();
    }

    take(id, n = 1) {
        if (this.count(id) < n) return false;
        const left = this.count(id) - n;
        if (left > 0) this.state.bag[id] = left;
        else delete this.state.bag[id];
        this.changed();
        return true;
    }

    // How many things in the bag count as `what` ('fish': any fish).
    haveWhat(what) {
        let n = 0;
        for (const [id, c] of Object.entries(this.state.bag)) if (counts(id, what)) n += c;
        return n;
    }

    // Takes `n` things that count as `what`, the least valuable first.
    takeWhat(what, n) {
        if (this.haveWhat(what) < n) return false;
        const ids = Object.keys(this.state.bag)
            .filter((id) => counts(id, what))
            .sort((a, b) => sellPrice(a) - sellPrice(b));
        let left = n;
        for (const id of ids) {
            const k = Math.min(left, this.count(id));
            this.take(id, k);
            left -= k;
            if (!left) break;
        }
        return true;
    }

    earn(n, why) {
        if (n <= 0) return;
        this.state.coins += n;
        if (why) this.feed(`+${yen(n)} ${why}`, 'gold');
        this.changed();
    }

    spend(n) {
        if (this.state.coins < n) return false;
        this.state.coins -= n;
        this.changed();
        return true;
    }

    // What's missing to pay `cost` ({ wood, stone, coins }), as words, or ''.
    shortOf(cost) {
        const out = [];
        for (const [k, n] of Object.entries(cost)) {
            const have = k === 'coins' ? this.state.coins : this.count(k);
            if (have < n) out.push(k === 'coins' ? `${yen(n - have)} more` : `${n - have} more ${nameFor(k, n - have).toLowerCase()}`);
        }
        return out.join(' and ');
    }

    pay(cost) {
        if (this.shortOf(cost)) return false;
        for (const [k, n] of Object.entries(cost)) {
            if (k === 'coins') this.state.coins -= n;
            else this.take(k, n);
        }
        this.changed();
        return true;
    }

    refund(cost) {
        for (const [k, n] of Object.entries(cost)) {
            if (k === 'coins') this.state.coins += n;
            else this.state.bag[k] = this.count(k) + n;
        }
        this.changed();
    }

    stat(name, n = 1) {
        this.state.stats[name] = (this.state.stats[name] || 0) + n;
    }

    seedKinds() {
        return CROPS.filter((c) => this.count(`seed:${c.id}`) > 0).map((c) => c.id);
    }

    // ------------------------------------------------------------------ telling the player

    feed(text, tone = 'green', id = null) {
        const key = ++this.feedKey;
        const until = performance.now() + 2800;
        this.store.set((s) => ({ feed: [...s.feed.slice(-4), { key, text, tone, id, until }] }));
    }

    nope(text) {
        this.sfx.nope();
        if (text) this.game.say(text);
        return true;
    }

    changed() {
        this.publish();
        clearTimeout(this.saveT);
        this.saveT = setTimeout(() => this.save(), 800);
    }

    publish() {
        const s = this.state;
        this.store.set({ coins: s.coins, bag: { ...s.bag }, log: { ...s.log }, upgrades: { ...s.upgrades }, requests: s.requests.slice(), plots: s.plots.filter((p) => p.open).length });
    }

    save() {
        clearTimeout(this.saveT);
        try {
            localStorage.setItem(KEY, JSON.stringify(this.state));
        } catch {
            /* storage blocked */
        }
    }

    // ------------------------------------------------------------------ panels

    // Busy with something (a task that has just ended still counts until the next frame).
    get busy() {
        return !!this.task && !this.task.done;
    }

    openPanel(panel) {
        if (this.busy) return;
        this.sfx.paper();
        this.store.set({ panel });
        this.game.setPaused(true);
    }

    closePanel() {
        if (!this.store.get().panel) return;
        this.store.set({ panel: null });
        this.game.setPaused(false);
    }

    // ------------------------------------------------------------------ the market

    sell(id, n = 1) {
        const k = Math.min(n, this.count(id));
        if (k <= 0) return;
        const price = sellPrice(id) * k;
        this.take(id, k);
        this.state.earned = (this.state.earned || 0) + price;
        this.earn(price, null);
        this.feed(`Sold ${k} ${nameFor(id, k)} · +${yen(price)}`, 'gold', id);
        this.sfx.coins(Math.min(6, 2 + k));
        this.stat('sold', k);
        this.quests?.progress('lifesell', this.state.earned);
    }

    // Prices at the stall: seeds, wood, stone and rice, and the better tools.
    shop() {
        const seeds = CROPS.map((c) => ({ id: `seed:${c.id}`, price: c.seed, kind: 'seed' }));
        const goods = MATERIALS.map((m) => ({ id: m.id, price: m.buy, kind: 'material' }));
        const tools = UPGRADES.map((u) => ({ id: u.id, name: u.name, price: u.price, note: u.note, kind: 'upgrade', owned: !!this.state.upgrades[u.id], locked: !!u.needs && !this.state.upgrades[u.needs] }));
        return { seeds, goods, tools };
    }

    buy(id, n = 1) {
        const up = UPGRADES.find((u) => u.id === id);
        if (up) {
            if (this.state.upgrades[id] || (up.needs && !this.state.upgrades[up.needs])) return false;
            if (!this.spend(up.price)) return this.nope(`That costs ${yen(up.price)}.`);
            this.state.upgrades[id] = true;
            if (id.startsWith('rod')) this.body.setRod(id === 'rod3' ? 3 : 2);
            this.sfx.coins(4);
            this.feed(`${up.name}!`, 'gold');
            this.changed();
            return true;
        }
        const it = item(id);
        const price = it?.kind === 'seed' ? cropById(it.crop)?.seed : it?.buy;
        if (!price) return false;
        if (!this.spend(price * n)) return this.nope(`That costs ${yen(price * n)}.`);
        this.give(id, n);
        this.sfx.coins(2);
        return true;
    }

    // ------------------------------------------------------------------ the request board

    refillRequests() {
        const reqs = this.state.requests;
        while (reqs.length < 3) {
            const used = new Set(reqs.map((r) => r.i));
            const who = new Set(reqs.map((r) => REQUESTS[r.i]?.who));
            const open = REQUESTS.map((r, i) => i).filter((i) => !used.has(i) && i !== this.state.lastRequest);
            // A different neighbour on each note, while there are enough of them.
            const fresh = open.filter((i) => !who.has(REQUESTS[i].who));
            const pool = fresh.length ? fresh : open;
            if (!pool.length) break;
            reqs.push({ i: pool[Math.floor(Math.random() * pool.length)] });
        }
    }

    requestInfo(r) {
        const def = REQUESTS[r.i];
        return { ...def, ready: def.want.every(([w, n]) => this.haveWhat(w) >= n) };
    }

    fulfil(index) {
        const r = this.state.requests[index];
        if (!r) return;
        const def = REQUESTS[r.i];
        if (!def.want.every(([w, n]) => this.haveWhat(w) >= n)) return this.nope('You don’t have everything yet.');
        for (const [w, n] of def.want) this.takeWhat(w, n);
        this.state.requests.splice(index, 1);
        this.state.lastRequest = r.i;
        this.refillRequests();
        this.earn(def.reward, `from ${def.who}`);
        this.sfx.coins(5);
        this.sfx.collect();
        this.stat('requests');
        this.quests?.progress('liferequest', this.state.stats.requests);
        this.game.say(`${def.who}: Thank you! That’s just what I needed.`);
        this.changed();
    }

    // ------------------------------------------------------------------ cooking and eating

    canCook(dish) {
        return dish.need.every(([w, n]) => this.haveWhat(w) >= n);
    }

    cook(dishId, station) {
        const dish = dishById(dishId);
        if (!dish || !this.canCook(dish)) return this.nope('Something is missing for that.');
        this.closePanel();
        for (const [w, n] of dish.need) this.takeWhat(w, n);
        const p = this.game.player.pos;
        // Steam rises from the pot on the stove (or over the campfire you are next to).
        let at = this.places.stove;
        if (station === 'campfire') {
            let bd = 1e9;
            for (const it of this.building.items) {
                if (it.rec.id !== 'campfire') continue;
                const d = Math.hypot(it.rec.x - p.x, it.rec.z - p.z);
                if (d < bd) {
                    bd = d;
                    at = { x: it.rec.x, z: it.rec.z, y: it.y };
                }
            }
        }
        const fx = this.game.fx;
        this.run(
            new Doing(this, {
                name: 'cook',
                clip: 'interact',
                clipOpts: { once: true },
                time: 2.3,
                face: Math.atan2(at.x - p.x, at.z - p.z),
                hits: [0.4, 1.4],
                onHit: (i) => (i === 0 ? this.sfx.sizzle() : this.sfx.pop()),
                onTick: () => {
                    if (Math.random() < 0.25) fx.emit(at.x + (Math.random() - 0.5) * 0.4, (at.y || p.y) + 1.1, at.z + (Math.random() - 0.5) * 0.4, 0, 1.8, 0, 0.7, 0.18, 0.95, 0.95, 0.95);
                },
                onDone: () => {
                    this.give(dishId, 1);
                    this.stat('cooked');
                    this.quests?.finish('lifecook');
                    this.game.say(`${dish.name}: ${dish.note}`);
                },
                onCancel: () => {
                    for (const [w, n] of dish.need) if (w !== 'fish' && w !== 'veg') this.give(w, n, true);
                },
            })
        );
        return true;
    }

    eat(dishId) {
        const dish = dishById(dishId);
        if (!dish || !this.take(dishId, 1)) return false;
        this.closePanel();
        const p = this.game.player.pos;
        this.run(
            new Doing(this, {
                name: 'eat',
                clip: 'eat',
                clipOpts: { mirror: true, once: true },
                tool: `food:${dishId}`,
                time: 1.7,
                hits: [0.75],
                onHit: () => this.sfx.munch(),
                onDone: () => {
                    this.game.fx.hearts(p.x, p.y + 1.7, p.z);
                    this.stat('eaten');
                    this.game.say(`Delicious. ${dish.name}, made in the valley.`);
                },
            })
        );
        return true;
    }

    // ------------------------------------------------------------------ fishing

    fish(spot) {
        return this.run(new Fishing(this, spot));
    }

    // A fish (or junk) on the bank: into the bag, the log and the catch card.
    landed(c) {
        if (c.junk) {
            this.give(c.junk.id, 1, true);
            this.store.set({ card: { key: Date.now(), junk: true, id: c.junk.id, name: c.junk.name, price: c.junk.price } });
            return;
        }
        const f = c.fish;
        this.give(f.id, 1, true);
        const log = (this.state.log[f.id] ||= { n: 0, best: 0 });
        const first = log.n === 0;
        const record = !first && c.size > log.best;
        log.n += 1;
        log.best = Math.max(log.best, c.size);
        this.stat('fish');
        this.store.set({ card: { key: Date.now(), id: f.id, name: f.name, jp: f.jp, size: c.size, price: f.price, first, record, note: f.note, water: this.task?.spot?.water?.name || '' } });
        this.quests?.finish('lifefish');
        this.quests?.mark('lifefishkinds', f.id);
        if (f.id === 'ogon') this.quests?.finish('lifekoi');
        this.changed();
    }

    reelHeld(input) {
        return input.down.has('KeyE') || input.down.has('Space') || input.down.has('Enter') || input.touchButtons.has('reel');
    }

    wantsMove(input) {
        return wantsMove(input);
    }

    // ------------------------------------------------------------------ the frame

    freeze(on) {
        this.frozen = on;
        if (this.game.input) this.game.input.frozen = on;
    }

    run(task) {
        if (this.task && !this.task.done) this.task.cancel();
        this.task = task;
        task.start();
        return true;
    }

    toggleBuild() {
        if (this.busy) return;
        if (this.building.active) this.building.close();
        else this.building.open();
    }

    dance() {
        const p = this.game.player;
        if (this.busy || this.game.vehicle || p.mode !== 'walk' || !p.grounded) return;
        if (this.building.active) this.building.close();
        this.run(new Dance(this));
    }

    openBag() {
        if (!this.busy) this.openPanel({ kind: 'bag', tab: 'items' });
    }

    update(dt, input) {
        const game = this.game;
        this.body.sync();
        // Travelling by the map (or anything else that moves you far in one go) ends what you
        // were doing there.
        const pos = game.player.pos;
        const jumped = this.lastPos && Math.hypot(pos.x - this.lastPos.x, pos.z - this.lastPos.z) > 6;
        (this.lastPos ||= { x: 0, z: 0 }).x = pos.x;
        this.lastPos.z = pos.z;
        if (jumped && this.task && !this.task.done) this.task.cancel();
        if (jumped && this.building.active) this.building.close();
        // Keys of our own, pressed since the last frame.
        const keys = this.keys;
        this.keys = [];
        const b = this.building;
        for (const code of keys) {
            if (code === 'KeyB') this.toggleBuild();
            else if (code === 'KeyI' || code === 'Tab') {
                if (code === 'Tab' && b.active) b.cycle(1);
                else if (code === 'KeyI') this.openBag();
            } else if (code === 'KeyG') this.dance();
            else if (b.active) {
                if (code === 'KeyR') b.rotate(1);
                else if (code === 'KeyQ') b.rotate(-1);
                else if (code === 'KeyX') b.pickUp();
                else if (code === 'BracketRight') b.cycle(1);
                else if (code === 'BracketLeft') b.cycle(-1);
                else if (/^Digit[0-9]$/.test(code)) {
                    const n = Number(code.slice(5));
                    const def = BUILDS[(n + 9) % 10];
                    if (def) b.choose(def.id);
                }
            }
        }
        // E in build mode builds (the build bar says so; there is no prompt).
        if (b.active && !this.task && input.pressed.has('act')) {
            input.take('act');
            b.place();
        }
        // Escape stops what you are doing before it opens the menu.
        if (input.pressed.has('escape') && (this.task || b.active)) {
            input.take('escape');
            if (this.task) this.task.cancel();
            else b.close();
        }
        if (this.task) {
            this.task.update(dt, input);
            if (this.task.done) this.task = null;
        }
        if (b.active && (game.vehicle || game.player.mode !== 'walk')) b.close();
        b.update(dt, input);
        this.garden.update(dt);
        this.gather.update(dt);
        // Old lines of the pick-up feed go.
        const feed = this.store.get().feed;
        if (feed.length && feed[0].until < performance.now()) this.store.set((s) => ({ feed: s.feed.filter((f) => f.until > performance.now()) }));
    }

    // What E does now: what the player is busy with, the build ghost, or the nearest of
    // our things in reach if it is nearer than what the game found (or the game found nothing).
    choose(near) {
        const game = this.game;
        if (this.task) {
            const pr = this.task.prompt;
            return pr ? { kind: 'life', label: pr.label, verb: pr.verb, run: () => this.task?.act() } : null;
        }
        const b = this.building;
        if (b.active) return null;
        if (game.vehicle) return near;
        const p = game.player;
        if (p.mode !== 'walk') return near;
        const yaw = game.view === 'first' ? game.rig.facing() : p.yaw;
        const px = p.pos.x;
        const pz = p.pos.z;
        let mine = null;
        for (const t of [this.places.target(px, pz, yaw), this.garden.target(px, pz, yaw), b.target(px, pz, yaw), this.gather.target(px, pz, yaw)]) {
            if (!t) continue;
            if (!mine || t.pri > mine.pri || (t.pri === mine.pri && t.d < mine.d)) mine = t;
        }
        const nd = near ? this.distanceTo(near) : Infinity;
        if (mine && (mine.pri >= 2 ? mine.d <= nd : nd > 2.2)) return mine;
        if (near) return near;
        if (mine) return mine;
        // Water within a cast.
        this.spotT -= 1 / 30;
        if (this.spotT <= 0) {
            this.spotT = 0.15;
            this.spot = p.grounded ? findSpot(game, this.state.upgrades.rod3 ? 3 : this.state.upgrades.rod2 ? 2 : 1) : null;
        }
        const spot = this.spot;
        if (spot) return { kind: 'life', label: spot.water.name, verb: 'Cast a line', run: () => this.fish(spot) };
        return null;
    }

    distanceTo(near) {
        const p = this.game.player.pos;
        const at = near.vehicle?.pos || near.npc?.pos || near.animal?.pos;
        if (at) return Math.hypot(at.x - p.x, at.z - p.z);
        if (near.place) return Math.hypot(near.place.x - p.x, near.place.z - p.z) - 1.5;
        return 0;
    }

    act(near) {
        if (near && near.kind === 'life' && near.run) {
            near.run();
            return true;
        }
        return false;
    }

    dispose() {
        window.removeEventListener('keydown', this.onKey);
        document.removeEventListener('visibilitychange', this.onHide);
        window.removeEventListener('pagehide', this.onHide);
        this.save();
        this.building.dispose();
        this.body.dispose();
        if (window.__villageLife === this) delete window.__villageLife;
    }
}
