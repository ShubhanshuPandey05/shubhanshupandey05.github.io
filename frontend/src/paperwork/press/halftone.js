/*
 * A photograph the way a two-colour press prints one: each ink gets its own screen of dots,
 * turned to its own angle, and the dots grow where that ink is needed. Returns one canvas
 * per plate, so the page can lay them over each other and let them slip out of register.
 */
export const loadImage = (url) =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
    });

// Grey values and outline of the picture, scaled to fill the frame from its foot upwards.
const sample = (img, w, h, { zoom = 1, x = 0.5, y = 1 }) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const k = Math.max(w / img.width, h / img.height) * zoom;
    ctx.drawImage(img, (w - img.width * k) * x, (h - img.height * k) * y, img.width * k, img.height * k);
    const { data } = ctx.getImageData(0, 0, w, h);
    return (px, py) => {
        const ix = Math.min(w - 1, Math.max(0, px | 0));
        const iy = Math.min(h - 1, Math.max(0, py | 0));
        const o = (iy * w + ix) * 4;
        return [(data[o] * 0.3 + data[o + 1] * 0.59 + data[o + 2] * 0.11) / 255, data[o + 3] / 255];
    };
};

export const halftone = (img, { width, height, dpr = 2, frame = {}, plates }) => {
    const at = sample(img, Math.round(width), Math.round(height), frame);
    return plates.map(({ ink, angle, pitch, cover, under }) => {
        const c = document.createElement('canvas');
        c.width = Math.round(width * dpr);
        c.height = Math.round(height * dpr);
        const ctx = c.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.fillStyle = ink;
        under?.(ctx, width, height);
        if (!cover) return c;
        const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
        const reach = Math.ceil(Math.hypot(width, height) / pitch / 2) + 1;
        ctx.beginPath();
        for (let j = -reach; j <= reach; j++) {
            for (let i = -reach; i <= reach; i++) {
                const x = width / 2 + (i * cos - j * sin) * pitch;
                const y = height / 2 + (i * sin + j * cos) * pitch;
                if (x < -pitch || y < -pitch || x > width + pitch || y > height + pitch) continue;
                const [light, there] = at(x, y);
                const amount = cover(light) * there;
                if (amount < 0.015) continue;
                const r = pitch * Math.min(0.74, Math.sqrt(amount / Math.PI) * (1 + 0.12 * amount));
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, 6.2832);
            }
        }
        ctx.fill();
        return c;
    });
};
