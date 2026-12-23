import { useLayoutEffect, useRef } from 'react';
import { role } from '../data/content';
import { gsap, lockScroll } from './motion';
import { finishIntro, store } from './store';

/*
 * The first visit of a session opens like a camera iris. Ravi Klaassens' R—K ’26 cuts a
 * window into a solid screen (an even-odd clip-path) and grows it from a square to a
 * frame to the whole page; Joffrey Spitzer counts to 100 in steps while it loads. Here
 * the window opens on the portrait, the count runs underneath, and the hero sets its
 * type as the window takes over the screen. A click, a key or the wheel hurries it along.
 */
const WORDS = ['Web apps', 'Mobile apps', 'APIs', 'Voice AI', 'Software'];

const hole = (x, y, w, h) =>
    `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x}px ${y}px, ${x + w}px ${y}px, ${x + w}px ${y + h}px, ${x}px ${y + h}px, ${x}px ${y}px)`;

// Never wait long for type: after a moment the page goes on with whatever has loaded.
const fontsReady = () =>
    Promise.race([
        Promise.all([document.fonts?.load('800 100px "Mona Sans Variable"'), document.fonts?.load('italic 400 100px "Fraunces Variable"')]),
        new Promise((resolve) => setTimeout(resolve, 1600)),
    ]).catch(() => {});

const Preloader = ({ words = WORDS }) => {
    const root = useRef(null);
    const count = useRef(null);
    const list = useRef(null);

    useLayoutEffect(() => {
        const el = root.current;
        let locked = true;
        lockScroll(true);
        const unlock = () => {
            if (locked) {
                locked = false;
                lockScroll(false);
            }
        };

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const frame = document.querySelector('[data-kn-iris]')?.getBoundingClientRect();
        const ok = frame && frame.width > 40 && frame.height > 40 && frame.top < vh;
        // First a square on the face, then a frame around the portrait, then everything.
        const fx = ok ? frame.left + frame.width / 2 : vw / 2;
        const face = ok ? Math.max(vh * 0.28, frame.top + frame.height * 0.3) : vh / 2;
        const sq = Math.min(vw, vh) * 0.16;
        // The window never cuts into the overlay's own type: it stays between the top line and the count.
        const ceil = (el.querySelector('.kn-pre__top')?.getBoundingClientRect().bottom ?? 0) + 20;
        const floor = (el.querySelector('.kn-pre__bottom')?.getBoundingClientRect().top ?? vh) - 20;
        const rw = ok ? Math.min(frame.width * 0.86, vw * 0.72) : vw * 0.3;
        const rh = Math.max(sq, Math.min(ok ? Math.min(frame.height * 0.7, vh * 0.62) : vh * 0.46, floor - ceil));
        const want = ok ? frame.top + frame.height * 0.06 + rh / 2 : vh / 2;
        const ry = Math.max(ceil + rh / 2, Math.min(floor - rh / 2, want));
        const fy = Math.max(ceil + sq / 2, Math.min(floor - sq / 2, face));

        const box = { x: fx, y: fy, w: 0, h: 0 };
        const draw = () => {
            el.style.clipPath = hole(box.x - box.w / 2, box.y - box.h / 2, box.w, box.h);
        };
        draw();

        const counter = { v: 0 };
        const ready = fontsReady();
        const lines = el.querySelectorAll('.kn-pre__line > span');
        const items = [...list.current.children];

        const tl = gsap.timeline({
            onComplete: () => {
                unlock();
                finishIntro();
            },
        });
        tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 }, 0)
            .to(box, { w: sq, h: sq, duration: 0.7, ease: 'expo.out', onUpdate: draw }, 0.15)
            .to(
                counter,
                {
                    v: 100,
                    duration: 1.75,
                    ease: 'steps(17)',
                    onUpdate: () => {
                        if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
                    },
                },
                0.2
            )
            .to(box, { x: fx, y: ry, w: rw, h: rh, duration: 1.15, ease: 'expo.inOut', onUpdate: draw }, 0.8);
        // A slot-machine roll: each word pushes the last one out, the two moving as one strip.
        items.forEach((item, i) => {
            const at = 0.2 + i * 0.34;
            // y: 0 clears the px offset GSAP would otherwise read from the CSS start position.
            tl.fromTo(item, { y: 0, yPercent: 105 }, { yPercent: 0, duration: 0.4, ease: 'expo.inOut' }, at);
            if (i > 0) tl.fromTo(items[i - 1], { yPercent: 0 }, { yPercent: -105, duration: 0.4, ease: 'expo.inOut', immediateRender: false }, at);
        });
        // Hold until the type has arrived, so the hero never swaps fonts mid-move.
        tl.addPause(2, () => {
            ready.then(() => tl.resume());
        })
            .addLabel('exit', 2.02)
            .to([...lines, items[items.length - 1]], { yPercent: -110, duration: 0.55, ease: 'power3.in', stagger: 0.025 }, 'exit')
            .add(() => store.set({ revealed: true }), 'exit+=0.3')
            .to(box, { x: vw / 2, y: vh / 2, w: vw + 8, h: vh + 8, duration: 1.05, ease: 'expo.inOut', onUpdate: draw }, 'exit+=0.2');

        // Impatient? The intro runs three times faster.
        const hurry = () => tl.timeScale(3.2);
        window.addEventListener('pointerdown', hurry);
        window.addEventListener('keydown', hurry);
        window.addEventListener('wheel', hurry, { passive: true });
        window.addEventListener('touchstart', hurry, { passive: true });

        return () => {
            window.removeEventListener('pointerdown', hurry);
            window.removeEventListener('keydown', hurry);
            window.removeEventListener('wheel', hurry);
            window.removeEventListener('touchstart', hurry);
            tl.kill();
            unlock();
        };
    }, []);

    return (
        <div className="kn-pre" ref={root} aria-hidden="true">
            <div className="kn-pre__top">
                <p className="kn-pre__line">
                    <span>Shubhanshu Pandey</span>
                </p>
                <p className="kn-pre__line">
                    <span>{role}, Surat</span>
                </p>
                <p className="kn-pre__line kn-pre__line--end">
                    <span>Portfolio ’26</span>
                </p>
            </div>
            <div className="kn-pre__bottom">
                <p className="kn-pre__line kn-pre__count">
                    <span ref={count}>000</span>
                </p>
                <div className="kn-pre__side">
                    <p className="kn-pre__line kn-pre__label">
                        <span>Warming up</span>
                    </p>
                    <p className="kn-pre__words" ref={list}>
                        {words.map((w) => (
                            <span key={w}>{w}</span>
                        ))}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Preloader;
