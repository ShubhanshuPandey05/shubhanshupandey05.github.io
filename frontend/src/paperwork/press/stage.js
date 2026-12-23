import { damp, isDark, readColors } from '../lib';
import { pointer, uncovered } from '../motion';
import { createPress } from './press';

/*
 * The table every project is laid out on. It looks after what the scenes have in common:
 * how far the sheet has been uncovered, a lamp that leans with the pointer, and resting
 * when there is nothing to see or nothing moves.
 *
 * build({ press, view, still }) returns
 *   layout()    the canvas has a new size: place things
 *   retint()    light and carbon have changed places: look the colours up again
 *   frame(now)  move, and return { sheets, more, ...what press.render takes }
 *
 * `view.narrow` is true where the paper lies above the words instead of beside them.
 *
 * `now` is { at, dt, seconds, lean, speed }: `at` is 0 when the sheet is still covered, 1 when
 * it has just been uncovered, and goes on counting while it lies open.
 */
const NAMES = ['--stock', '--a', '--b', '--c', '--type', '--form'];

// The colours of a paper and the inks that go with it.
export const paperOf = (stock) => {
    const el = document.querySelector(`.pw-swatches [data-stock="${stock}"]`) || document.documentElement;
    const [paper, a, b, c, type, form] = readColors(el, NAMES);
    return { stock: paper, backStock: paper.map((v) => v * (isDark() ? 1.3 : 0.96)), inks: [a, b, c, type, form] };
};

// With reduced motion a scene is shown once, opened out, the way it looks best.
const OPEN = 1.4;

export const stageScene =
    ({ slot, build }) =>
    (canvas, { still, invalidate }) => {
        const press = createPress(canvas);
        if (!press) return null;
        const view = { w: 1, h: 1, dpr: 1, narrow: false };
        const lean = { x: 0, y: 0 };
        let scene = null;
        let drawn = false;
        let before = null;

        return {
            get scene() {
                return scene;
            },
            resize(w, h, dpr, cssW, cssH) {
                press.resize(w, h, cssW, cssH);
                Object.assign(view, { w: cssW, h: cssH, dpr, narrow: getComputedStyle(canvas).getPropertyValue('--stacked').trim() === '1' });
                if (!scene) scene = build({ press, view, still, invalidate });
                scene.layout?.();
                drawn = false;
            },
            retint() {
                scene?.retint?.();
                drawn = false;
            },
            frame(seconds, dt, passed) {
                if (!scene) return false;
                const at = still ? OPEN : uncovered(slot());
                const covered = at < -0.02;
                if (covered && drawn) return false;
                const px = pointer.active && !still ? pointer.x / window.innerWidth - 0.5 : 0;
                const py = pointer.active && !still ? pointer.y / window.innerHeight - 0.5 : 0;
                lean.x = damp(lean.x, px, 4, dt);
                lean.y = damp(lean.y, py, 4, dt);
                const speed = before === null ? 0 : (at - before) / Math.max(0.008, passed);
                before = at;
                const { more, ...shot } = scene.frame({ at, dt, passed, seconds, lean, speed: Math.max(-6, Math.min(6, speed)) });
                press.render({
                    distance: Math.max(view.w, view.h) * 1.35,
                    sun: [-0.5 + lean.x * 0.7, 0.66 - lean.y * 0.5, 1],
                    radius: Math.hypot(view.w, view.h) * 0.6,
                    floorZ: 0,
                    floorShade: isDark() ? [0, 0, 0] : [0.05, 0.12, 0.1],
                    softness: 0.6,
                    dark: isDark(),
                    ...shot,
                });
                drawn = true;
                return !covered && (more || Math.abs(lean.x - px) + Math.abs(lean.y - py) > 0.003);
            },
            destroy() {
                press.destroy();
            },
        };
    };
