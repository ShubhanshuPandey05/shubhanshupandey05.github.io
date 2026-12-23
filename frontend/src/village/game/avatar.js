import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { locomotion, newMotion } from './character';

/*
 * Anime-style people. The models are VRoid Studio's own sample characters, which the
 * VRoid Project (pixiv) released under CC0 (see public/village/models/README.md).
 * They come as VRM files: a skinned glTF with a humanoid skeleton, toon materials,
 * blinking and smiling shapes, and spring bones that let hair and clothes swing.
 *
 * Nothing is played from an animation file. The same procedural poses the game has
 * always used (walking, running, swimming, flying, sitting, and each villager's job)
 * are turned into rotations of the humanoid bones every frame.
 */
let loader = null;
const getLoader = () => {
    if (!loader) {
        loader = new GLTFLoader();
        loader.register((parser) => new VRMLoaderPlugin(parser));
    }
    return loader;
};

export const modelUrl = (name) => `${import.meta.env.BASE_URL}village/models/${name}.vrm`;

export const loadVrm = async (name) => {
    const gltf = await getLoader().loadAsync(modelUrl(name));
    const vrm = gltf.userData.vrm;
    if (!vrm) throw new Error(`${name} is not a VRM`);
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons?.(gltf.scene);
    VRMUtils.rotateVRM0(vrm);
    vrm.scene.traverse((o) => {
        if (o.isMesh) {
            o.frustumCulled = false;
            o.castShadow = false;
        }
    });
    return vrm;
};

const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'];
const JOINTS = ['Proximal', 'Intermediate', 'Distal'];

const sunglasses = () => {
    const g = new THREE.Group();
    const lensMat = new THREE.MeshToonMaterial({ color: '#101318', emissive: '#0c1830', emissiveIntensity: 0.35 });
    const frameMat = new THREE.MeshToonMaterial({ color: '#1d1d1f' });
    const lensGeo = new THREE.CircleGeometry(1, 20);
    lensGeo.scale(0.034, 0.024, 1);
    for (const s of [-1, 1]) {
        const lens = new THREE.Mesh(lensGeo, lensMat);
        lens.position.set(s * 0.034, 0, 0);
        lens.rotation.y = s * 0.12;
        g.add(lens);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 4, 20), frameMat);
        rim.scale.set(0.034, 0.024, 0.03);
        rim.position.copy(lens.position);
        rim.rotation.y = lens.rotation.y;
        g.add(rim);
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.005, 0.1), frameMat);
        temple.position.set(s * 0.07, 0.006, -0.05);
        g.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), frameMat);
    bridge.position.set(0, 0.012, 0.002);
    g.add(bridge);
    return g;
};

export class Avatar {
    /*
     * vrm: a loaded VRM. opts.height: how tall to make them in metres. opts.glasses: put
     * sunglasses on (the player).
     */
    constructor(vrm, opts = {}) {
        this.vrm = vrm;
        this.root = new THREE.Group();
        this.body = new THREE.Group(); // pitches and rolls about the hips, like the old model
        this.scaler = new THREE.Group();
        this.root.add(this.body);
        this.body.add(this.scaler);
        this.scaler.add(vrm.scene);
        this.motion = newMotion();
        this.blinkIn = 1 + Math.random() * 3;
        this.blink = 0;
        this.smile = 0;
        this.seed = Math.random() * 100;

        const h = vrm.humanoid;
        this.bone = (name) => h.getNormalizedBoneNode(name);
        // Measure in the rest pose.
        vrm.scene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(vrm.scene);
        const tall = box.max.y - box.min.y;
        const scale = (opts.height || 1.7) / (tall * 0.98);
        this.scaler.scale.setScalar(scale);
        const hips = new THREE.Vector3();
        h.getRawBoneNode('hips').getWorldPosition(hips);
        this.hipsRest = (hips.y - box.min.y) * scale;
        this.body.position.y = this.hipsRest;
        vrm.scene.position.y = -hips.y;
        this.scale = scale;

        this.headMeshes = [];
        vrm.scene.traverse((o) => {
            if (o.isMesh && /face|hair/i.test(o.name + (o.parent?.name || ''))) this.headMeshes.push(o);
        });
        if (opts.glasses) this.addGlasses();
        this.fingers = [];
        for (const side of ['left', 'right']) {
            for (const f of FINGERS) {
                for (const j of JOINTS) {
                    const b = this.bone(`${side}${f}${j}`);
                    if (b) this.fingers.push({ b, side: side === 'left' ? 1 : -1, thumb: f === 'Thumb' });
                }
            }
        }
        this.firstPerson = false;
        this.flip = vrm.meta?.metaVersion === '0' ? -1 : 1;
    }

    addGlasses() {
        const h = this.vrm.humanoid;
        const head = h.getRawBoneNode('head');
        const le = h.getRawBoneNode('leftEye');
        const re = h.getRawBoneNode('rightEye');
        if (!head || !le || !re) return;
        this.root.updateMatrixWorld(true);
        const a = le.getWorldPosition(new THREE.Vector3());
        const b = re.getWorldPosition(new THREE.Vector3());
        const mid = a.clone().add(b).multiplyScalar(0.5);
        // The eye bones sit deep in the head; the glasses go just behind the tip of the nose.
        let front = mid.z + 0.08 * this.scale;
        for (const m of this.headMeshes) {
            if (!/face/i.test(m.name + (m.parent?.name || ''))) continue;
            const box = new THREE.Box3().setFromObject(m);
            if (Number.isFinite(box.max.z)) front = Math.max(front, box.max.z);
        }
        const g = sunglasses();
        // Anime faces have big eyes set wide, so the glasses are sized to the head, not the eye bones.
        const k = 1.2 * (this.scale / 1.0);
        g.scale.setScalar(k);
        g.position.set(mid.x, mid.y + 0.004 * k, front - 0.02 * k);
        this.root.add(g);
        g.updateMatrixWorld(true);
        head.attach(g);
        this.glasses = g;
        this.headMeshes.push(...g.children);
    }

    // In first person the body is hidden: a camera inside a skinned anime model sees the
    // inside of its collar and hair whichever way it turns.
    setFirstPerson(on) {
        this.firstPerson = on;
        this.vrm.scene.visible = !on;
        if (this.glasses) this.glasses.visible = !on;
    }

    setOutfit() {
        /* one outfit for now */
    }

    animate(dt, s) {
        this.pose(dt, locomotion(this.motion, dt, { ...s, seed: this.seed }), s);
    }

    // Applies a pose (see newPose in character.js) to the humanoid bones, then lets the hair swing.
    pose(dt, P, s = {}) {
        const b = this.bone;
        // Angles are given for a body facing +Z. A VRM 0.x rig is built facing -Z and
        // turned round, so its bones' own X and Z axes point the other way.
        const fx = this.flip;
        const set = (name, x, y, z) => {
            const n = b(name);
            if (n) n.rotation.set(x * fx, y, z * fx);
        };
        // Legs: index 0 is the right leg (on -X, the model facing +Z).
        const legNames = ['right', 'left'];
        for (let i = 0; i < 2; i++) {
            const L = P.legs[i];
            const n = legNames[i];
            set(`${n}UpperLeg`, -L.hip, 0, L.hipZ);
            set(`${n}LowerLeg`, L.knee, 0, 0);
            // Keep the feet near level with the ground.
            set(`${n}Foot`, Math.max(-0.5, Math.min(0.6, L.hip - L.knee)) * 0.6, 0, 0);
        }
        // Arms: from the T-pose, lowered to the side, then swung.
        for (let i = 0; i < 2; i++) {
            const A = P.arms[i];
            const n = legNames[i];
            const sgn = i === 0 ? 1 : -1; // right arm points to -X
            set(`${n}UpperArm`, -A.sh, A.twist || 0, sgn * (1.32 - A.out));
            set(`${n}LowerArm`, 0, -sgn * A.el, 0);
            set(`${n}Hand`, 0, 0, sgn * (A.wrist ?? 0.08));
            set(`${n}Shoulder`, 0, 0, sgn * 0.05);
        }
        const grips = [P.arms[1].grip ?? 0.3, P.arms[0].grip ?? 0.3];
        for (const f of this.fingers) {
            const g = f.side === 1 ? grips[0] : grips[1];
            if (f.thumb) f.b.rotation.set(0, -f.side * g * 0.5, 0);
            else f.b.rotation.set(0, 0, -f.side * g * 0.9 * fx);
        }
        set('hips', 0, 0, 0);
        set('spine', P.spineX * 0.45, P.spineY * 0.5, (P.spineZ || 0) * 0.5);
        set('chest', P.spineX * 0.35, P.spineY * 0.5, (P.spineZ || 0) * 0.5);
        set('upperChest', P.spineX * 0.2, 0, 0);
        set('neck', P.neckX * 0.45, P.neckY * 0.5, 0);
        set('head', P.neckX * 0.55, P.neckY * 0.5, 0);
        this.body.position.y = this.hipsRest + P.hipsY;
        this.body.rotation.x = P.bodyX;
        this.body.rotation.z = P.bodyZ;

        // Face: blink now and then, smile when asked to.
        this.blinkIn -= dt;
        if (this.blinkIn < 0) {
            this.blink = Math.min(1, this.blink + dt * 14);
            if (this.blinkIn < -0.12) this.blinkIn = 2 + Math.random() * 4;
        } else this.blink = Math.max(0, this.blink - dt * 10);
        const em = this.vrm.expressionManager;
        if (em) {
            em.setValue('blink', this.blink);
            this.smile += ((s.smile || 0) - this.smile) * Math.min(1, dt * 4);
            em.setValue('happy', this.smile);
        }
        this.vrm.update(dt);
    }

    // After a jump across the map, so the hair does not whip across it.
    settle() {
        this.vrm.springBoneManager?.reset();
    }
}
