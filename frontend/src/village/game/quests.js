/*
 * Tasks and achievements. The first five walk a visitor through the portfolio (his house,
 * the workshops, the notice board, the skills farm, the post box); the rest are for
 * exploring. Each finished task is an achievement, kept in this browser.
 */
const KEY = 'village_progress_v1';

export const TASKS = [
    { id: 'home', group: 'Portfolio', title: 'Visit Shubhanshu’s house', hint: 'The thatched house on the village square.' },
    { id: 'workshops', group: 'Portfolio', title: 'Look inside every workshop', hint: 'Each project has a workshop along the road east of the square.', goal: 1 },
    { id: 'board', group: 'Portfolio', title: 'Read the village notice board', hint: 'On the square: where he has worked.' },
    { id: 'skills', group: 'Portfolio', title: 'Find the skills farm', hint: 'The fenced vegetable rows east of the square, and the shed beside them.' },
    { id: 'post', group: 'Portfolio', title: 'Leave a letter in the post box', hint: 'The red post box on the square.' },
    { id: 'villagers', group: 'Explore', title: 'Say hello to everyone in the valley', hint: 'Walk up to a villager and press E. They are at work all over: the paddies, the farms, the wheat, the pasture, the square, the roads, the shrine and the dock.', goal: 12 },
    { id: 'pets', group: 'Explore', title: 'Pet a dog, a cat, a cow and a goat', hint: 'The dog waits on the square, the cat naps by Shubhanshu’s house, the cows graze past the wheat, the goats climb the shrine hill.', goal: 4 },
    { id: 'meadow', group: 'Explore', title: 'Walk a kilometre through the grass', hint: 'Anywhere green.', goal: 1000, unit: 'm' },
    { id: 'sakura', group: 'Explore', title: 'Stand in the falling petals', hint: 'Under any cherry tree in blossom.' },
    { id: 'swim', group: 'Explore', title: 'Swim fifty metres', hint: 'The river, the ponds or the lake.', goal: 50, unit: 'm' },
    { id: 'drive', group: 'Explore', title: 'Drive a kei truck half a kilometre', hint: 'One is parked by the square. E to get in.', goal: 500, unit: 'm' },
    { id: 'boat', group: 'Explore', title: 'Take a boat out', hint: 'At the lake’s dock (the swan boats count too), or on the river by the red bridge.', goal: 150, unit: 'm' },
    { id: 'rides', group: 'Explore', title: 'Try every way to get around', hint: 'A bicycle, the red moped by the post box, a kei truck, a tractor by the fields, a boat, a swan boat and the hot-air balloon.', goal: 7 },
    { id: 'cycle', group: 'Explore', title: 'Cycle up the hill to the shrine', hint: 'Bicycles wait by Shubhanshu’s house and the vending machine. The road climbs past the workshops; Shift to stand on the pedals.' },
    { id: 'balloon', group: 'Explore', title: 'Float above the valley in the balloon', hint: 'The hot-air balloon waits in the meadow past the workshops. Hold W to fire the burner.', goal: 150, unit: 'm' },
    { id: 'fly', group: 'Explore', title: 'Fly above the clouds', hint: 'F to fly, Space to climb.' },
    { id: 'summit', group: 'Explore', title: 'Reach the summit flag', hint: 'The highest peak, north of the village.' },
    { id: 'bell', group: 'Explore', title: 'Ring the shrine bell', hint: 'Up the lantern path, through the red gates.' },
    { id: 'island', group: 'Explore', title: 'Set foot on the island', hint: 'In the middle of Mirror lake.' },
    { id: 'cranes', group: 'Explore', title: 'Find the paper cranes', hint: 'Ten of them, hidden all over the valley. One is up in the clouds.', goal: 10 },
    { id: 'drink', group: 'Explore', title: 'Buy a cold drink', hint: 'The vending machine on the square.' },
    { id: 'rain', group: 'Explore', title: 'Get caught in a shower', hint: 'Showers pass every few minutes, or pick rain in Settings.' },
    { id: 'firstperson', group: 'Explore', title: 'See it through his eyes', hint: 'V switches to first person.' },
    { id: 'teleport', group: 'Explore', title: 'Travel by the map', hint: 'M opens the map; pick anywhere.' },
];

export class Quests {
    constructor(onDone) {
        this.onDone = onDone;
        this.state = { done: {}, counts: {}, seen: {} };
        try {
            const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
            if (raw && raw.done) this.state = { done: raw.done, counts: raw.counts || {}, seen: raw.seen || {} };
        } catch {
            /* fresh start */
        }
        this.goals = {};
        for (const t of TASKS) this.goals[t.id] = t.goal || 1;
    }

    setGoal(id, n) {
        this.goals[id] = Math.max(1, n);
    }

    save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(this.state));
        } catch {
            /* storage blocked */
        }
    }

    isDone(id) {
        return !!this.state.done[id];
    }

    count(id) {
        return this.state.counts[id] || 0;
    }

    // Sets progress to `value` (if larger) and finishes the task once it reaches its goal.
    progress(id, value) {
        if (this.isDone(id)) return;
        const prev = this.state.counts[id] || 0;
        if (value <= prev) return;
        this.state.counts[id] = value;
        if (value >= this.goals[id]) this.finish(id);
        else if (Math.floor(value) !== Math.floor(prev)) this.saveSoon();
    }

    // Counts one more distinct thing (a workshop visited, a crane found).
    mark(id, thing) {
        const key = `${id}:${thing}`;
        if (this.state.seen[key]) return false;
        this.state.seen[key] = 1;
        this.progress(id, this.count(id) + 1);
        this.save();
        return true;
    }

    finish(id) {
        if (this.isDone(id)) return;
        this.state.done[id] = Date.now();
        this.state.counts[id] = this.goals[id];
        this.save();
        const task = TASKS.find((t) => t.id === id);
        this.onDone?.(task, this.doneCount(), TASKS.length);
    }

    saveSoon() {
        clearTimeout(this._t);
        this._t = setTimeout(() => this.save(), 1500);
    }

    doneCount() {
        return TASKS.filter((t) => this.isDone(t.id)).length;
    }

    list() {
        return TASKS.map((t) => ({ ...t, done: this.isDone(t.id), count: Math.min(this.count(t.id), this.goals[t.id]), goal: this.goals[t.id] }));
    }

    reset() {
        this.state = { done: {}, counts: {}, seen: {} };
        this.save();
    }
}
