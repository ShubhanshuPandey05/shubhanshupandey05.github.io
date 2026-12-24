import * as THREE from 'three';
import { item } from './items';
import { itemKit } from './models';
import { kitMaterial } from './kit';

/*
 * Pictures of things for the bag, the market and the build menu, drawn from the same
 * models as in the world with the game's own renderer (no second WebGL context, which
 * phones dislike). Each is drawn once, the first time a panel needs it, and kept.
 */
const SIZE = 128;
const cache = new Map();
let rig = null;

const setup = () => {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fff7e8', '#8a8f80', 2.3));
    const sun = new THREE.DirectionalLight('#ffffff', 1.6);
    sun.position.set(2, 4, 3);
    scene.add(sun);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
    const target = new THREE.WebGLRenderTarget(SIZE, SIZE, { samples: 0 });
    target.texture.colorSpace = THREE.SRGBColorSpace;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    return { scene, camera, target, canvas, pixels: new Uint8Array(SIZE * SIZE * 4) };
};

// A data URL picture of item `id` (or of a thing to build, given kind 'build'), or null.
export const thumb = (game, id, kind = item(id)?.kind || 'build') => {
    const key = `${kind}:${id}`;
    if (cache.has(key)) return cache.get(key);
    const renderer = game?.renderer;
    if (!renderer) return null;
    let url = null;
    try {
        rig ||= setup();
        const { scene, camera, target, canvas, pixels } = rig;
        const mesh = itemKit(id, kind).mesh(kitMaterial());
        scene.add(mesh);
        const sphere = mesh.geometry.boundingSphere;
        const r = Math.max(0.05, sphere.radius);
        // Fish from the side; everything else from a little above, three-quarters on.
        const dir = kind === 'fish' ? new THREE.Vector3(1, 0.32, 0.14) : new THREE.Vector3(0.8, 0.75, 1.25);
        dir.normalize();
        const dist = (r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.02;
        camera.position.copy(sphere.center).addScaledVector(dir, dist);
        camera.near = dist / 20;
        camera.far = dist * 4;
        camera.updateProjectionMatrix();
        camera.lookAt(sphere.center);

        const prevTarget = renderer.getRenderTarget();
        const prevColor = renderer.getClearColor(new THREE.Color());
        const prevAlpha = renderer.getClearAlpha();
        renderer.setRenderTarget(target);
        renderer.setClearColor(0x000000, 0);
        renderer.clear(true, true, true);
        renderer.render(scene, camera);
        renderer.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, pixels);
        renderer.setRenderTarget(prevTarget);
        renderer.setClearColor(prevColor, prevAlpha);
        scene.remove(mesh);
        mesh.geometry.dispose();

        // The render target's rows run bottom to top.
        const g = canvas.getContext('2d');
        const img = g.createImageData(SIZE, SIZE);
        for (let y = 0; y < SIZE; y++) img.data.set(pixels.subarray((SIZE - 1 - y) * SIZE * 4, (SIZE - y) * SIZE * 4), y * SIZE * 4);
        g.putImageData(img, 0, 0);
        url = canvas.toDataURL('image/png');
    } catch (e) {
        console.warn('village: could not draw a picture of', id, e);
        url = null;
    }
    cache.set(key, url);
    redraw(game);
    return url;
};

// Drawing into the picture's target leaves the page's canvas blank until the next frame,
// and while a panel is open the game is paused: draw the world once more behind it.
let pending = false;
const redraw = (game) => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
        pending = false;
        if (!game.disposed && game.scene && game.camera) game.renderer.render(game.scene, game.camera);
    });
};
