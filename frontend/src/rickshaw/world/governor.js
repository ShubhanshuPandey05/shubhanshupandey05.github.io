/*
 * The governor: it watches how long frames take, and gives away trimmings until the ride is
 * smooth. It measures in short stretches, with a pause after every change.
 *
 * Two things it knows about slow frames: a phone that is saving its battery runs at 30
 * frames a second on purpose, and giving things away does not help it, so then they come
 * back. And a computer that cannot keep a moving planet up even at the lowest setting is
 * better off with still pictures.
 */
const GOOD = 1 / 46;
const CAPPED = 1 / 27;
const POOR = 1 / 16;
const HOPELESS = 1 / 11;
const PAUSE = 0.7;
const STRETCH = 1.4;

export const createGovernor = ({ tier, settled = false, change, tired }) => {
    let pause = PAUSE;
    let time = 0;
    let frames = [];
    let before = 0; // the frame time that made us give something away
    let done = settled;
    const reset = (wait) => {
        pause = wait;
        time = 0;
        frames = [];
    };
    return (dt) => {
        if (done) return;
        if (dt > 0.7) {
            reset(PAUSE); // back from another tab
            return;
        }
        if (pause > 0) {
            pause -= dt;
            return;
        }
        time += dt;
        frames.push(dt);
        if (time < STRETCH || frames.length < 6) return;
        // One long frame is a hiccup, not a slow computer: the worst tenth does not count.
        const usual = frames.sort((a, b) => a - b).slice(0, Math.floor(frames.length * 0.9));
        const mean = usual.reduce((sum, v) => sum + v, 0) / usual.length;
        reset(0);
        if (before) {
            const helped = mean < before * 0.86;
            const capped = before < CAPPED;
            before = 0;
            if (!helped && capped) {
                done = true;
                change((tier += 1), true);
                return;
            }
        }
        if (mean <= GOOD) return;
        if (tier > 0) {
            before = mean;
            tier = mean > POOR ? 0 : tier - 1;
            change(tier, false);
            reset(PAUSE);
        } else if (mean > HOPELESS) {
            done = true;
            tired();
        }
    };
};
