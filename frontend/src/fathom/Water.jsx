import { useEffect, useRef } from 'react';
import { depthStore } from './depth';
import { clamp, finePointer, reducedMotion } from './lib';

/*
 * The water itself, on one fixed canvas behind the text:
 *   - marine snow: specks that sink slowly and stream upward as you dive;
 *   - the lamp: deeper than the light reaches, your pointer becomes a
 *     submersible's lamp, and only the snow inside its beam shows;
 *   - bioluminescence: move fast through the dark and plankton flash in your wake.
 * Nothing is drawn above the waterline, and nothing at all with reduced motion.
 */
const Water = () => {
    const ref = useRef(null);

    useEffect(() => {
        if (reducedMotion()) return undefined;
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        let w = 0;
        let h = 0;
        let dpr = 1;
        let raf = 0;
        let lastY = window.scrollY;
        let lastT = performance.now();
        const fine = finePointer();
        const lamp = { x: 0, y: 0, tx: 0, ty: 0, seen: false };
        const sparks = [];
        let snow = [];

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round(clamp((w * h) / 9000, 50, 150));
            snow = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                z: 0.25 + Math.random() * 0.75,
                drift: (Math.random() - 0.5) * 0.12,
                phase: Math.random() * Math.PI * 2,
            }));
            if (!lamp.seen) {
                lamp.x = lamp.tx = w * 0.5;
                lamp.y = lamp.ty = h * 0.42;
            }
        };

        const onMove = (e) => {
            if (e.pointerType === 'touch') return;
            const dx = e.clientX - lamp.tx;
            const dy = e.clientY - lamp.ty;
            lamp.tx = e.clientX;
            lamp.ty = e.clientY;
            lamp.seen = true;
            // Plankton glow when the water is disturbed, if it's dark enough to see them.
            const speed = Math.hypot(dx, dy);
            if (speed > 14 && depthStore.get().depth > 600 && sparks.length < 70) {
                const n = Math.min(4, Math.floor(speed / 14));
                for (let i = 0; i < n; i++) {
                    sparks.push({
                        x: e.clientX - dx * Math.random() + (Math.random() - 0.5) * 18,
                        y: e.clientY - dy * Math.random() + (Math.random() - 0.5) * 18,
                        life: 1,
                        size: 0.8 + Math.random() * 1.6,
                        vx: (Math.random() - 0.5) * 0.3,
                        vy: -0.1 - Math.random() * 0.25,
                    });
                }
            }
        };
        const onTouch = (e) => {
            const t = e.touches?.[0];
            if (!t || depthStore.get().depth < 600) return;
            for (let i = 0; i < 10 && sparks.length < 70; i++) {
                const a = Math.random() * Math.PI * 2;
                const r = Math.random() * 30;
                sparks.push({ x: t.clientX + Math.cos(a) * r, y: t.clientY + Math.sin(a) * r, life: 1, size: 0.8 + Math.random() * 1.8, vx: Math.cos(a) * 0.2, vy: Math.sin(a) * 0.2 - 0.15 });
            }
        };

        const frame = (now) => {
            raf = requestAnimationFrame(frame);
            const dt = Math.min(50, now - lastT) / 16.67;
            lastT = now;
            const { depth, waterline } = depthStore.get();
            const sy = window.scrollY;
            const scrolled = sy - lastY;
            lastY = sy;
            ctx.clearRect(0, 0, w, h);
            // Above the water there is nothing to draw.
            const top = waterline < 0 ? 0 : Math.max(0, waterline);
            if (depth < -40 || top >= h) return;

            const d = Math.max(0, depth);
            // 0 near the surface, 1 in the dark. Sunlight is gone by about 1,000 m.
            const dark = clamp(Math.log10(1 + d) / 3, 0, 1);

            lamp.x += (lamp.tx - lamp.x) * 0.12 * dt;
            lamp.y += (lamp.ty - lamp.y) * 0.12 * dt;
            const radius = Math.min(320, Math.max(220, w * 0.2));

            ctx.save();
            if (top > 0) {
                ctx.beginPath();
                ctx.rect(0, top, w, h - top);
                ctx.clip();
            }

            // The lamp's beam: a soft pool of light in the dark water.
            if (dark > 0.45) {
                const glow = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, radius);
                const a = 0.075 * clamp((dark - 0.45) / 0.4, 0, 1);
                glow.addColorStop(0, `rgba(150, 225, 240, ${a})`);
                glow.addColorStop(0.55, `rgba(110, 190, 220, ${a * 0.35})`);
                glow.addColorStop(1, 'rgba(110, 190, 220, 0)');
                ctx.fillStyle = glow;
                ctx.fillRect(lamp.x - radius, lamp.y - radius, radius * 2, radius * 2);
            }

            // Marine snow.
            for (const p of snow) {
                p.y += (0.16 + 0.22 * p.z) * dt - scrolled * (0.35 + 0.65 * p.z);
                p.x += (p.drift + Math.sin(now * 0.0004 + p.phase) * 0.06) * dt;
                if (p.y < -4) p.y += h + 8;
                if (p.y > h + 4) p.y -= h + 8;
                if (p.x < -4) p.x += w + 8;
                if (p.x > w + 4) p.x -= w + 8;
                if (p.y < top) continue;
                const dist = Math.hypot(p.x - lamp.x, p.y - lamp.y);
                const lit = Math.max(0, 1 - dist / radius) ** 1.6;
                // Near the surface the specks catch daylight; in the dark only the lamp shows them.
                const alpha = (1 - dark) * 0.32 * p.z + lit * 0.75 * dark + 0.05 * dark * p.z;
                if (alpha < 0.02) continue;
                ctx.fillStyle = `rgba(225, 246, 250, ${alpha.toFixed(3)})`;
                const s = 0.6 + p.z * 1.3;
                ctx.fillRect(p.x, p.y, s, s);
            }

            // Bioluminescent sparks.
            ctx.globalCompositeOperation = 'lighter';
            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                s.life -= 0.018 * dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt - scrolled;
                if (s.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                const a = Math.sin(s.life * Math.PI) * 0.9;
                const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 6);
                g.addColorStop(0, `rgba(140, 255, 230, ${a})`);
                g.addColorStop(0.3, `rgba(80, 230, 210, ${a * 0.35})`);
                g.addColorStop(1, 'rgba(60, 200, 200, 0)');
                ctx.fillStyle = g;
                ctx.fillRect(s.x - s.size * 6, s.y - s.size * 6, s.size * 12, s.size * 12);
            }
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
        };

        resize();
        window.addEventListener('resize', resize);
        if (fine) window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('touchstart', onTouch, { passive: true });
        const unsubscribe = depthStore.subscribe(() => {});
        raf = requestAnimationFrame(frame);
        const onVisibility = () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) {
                lastT = performance.now();
                raf = requestAnimationFrame(frame);
            }
        };
        document.addEventListener('visibilitychange', onVisibility);

        return () => {
            cancelAnimationFrame(raf);
            unsubscribe();
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('touchstart', onTouch);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    return <canvas ref={ref} className="fx-water" aria-hidden="true" />;
};

export default Water;
