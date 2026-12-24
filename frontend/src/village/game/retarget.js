import * as THREE from 'three';

/*
 * The arithmetic that moves an animation made on one skeleton onto another. It is shared
 * by the offline bake (scripts/bake-village-motions.mjs), which turns the Quaternius clips
 * into clips for a "canonical" humanoid, and by the game, which fits those clips to each
 * VRM character at load time.
 *
 * The idea: bring both skeletons into the same reference pose, a precise T-pose (arms
 * straight out along X, legs straight down, palms down), and describe the animation as
 * how far each bone turns away from that pose. A turn away from the reference means the
 * same thing on any body, so it can be handed from one to the other. Arms, hands and legs
 * are lined up by the direction from joint to joint, which is anatomical on every rig;
 * the spine, neck, head, shoulders and feet keep their own rest pose, because where a rig
 * puts those joints inside the body varies from one rig to the next.
 *
 * Everything here is in the character's own frame: facing +Z, up +Y, its left side at +X.
 */

// The VRM humanoid bones that animation drives, parents before children.
export const BONES = [
    'hips',
    'spine',
    'chest',
    'upperChest',
    'neck',
    'head',
    'leftShoulder',
    'leftUpperArm',
    'leftLowerArm',
    'leftHand',
    'rightShoulder',
    'rightUpperArm',
    'rightLowerArm',
    'rightHand',
    'leftUpperLeg',
    'leftLowerLeg',
    'leftFoot',
    'leftToes',
    'rightUpperLeg',
    'rightLowerLeg',
    'rightFoot',
    'rightToes',
];
const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'];
for (const side of ['left', 'right']) {
    for (const f of FINGERS) {
        for (const j of f === 'Thumb' ? ['Metacarpal', 'Proximal', 'Distal'] : ['Proximal', 'Intermediate', 'Distal']) BONES.push(`${side}${f}${j}`);
    }
}
export const BONE_INDEX = Object.fromEntries(BONES.map((b, i) => [b, i]));

// Each bone's parent in the full VRM humanoid.
export const PARENT = {
    hips: null,
    spine: 'hips',
    chest: 'spine',
    upperChest: 'chest',
    neck: 'upperChest',
    head: 'neck',
};
for (const side of ['left', 'right']) {
    Object.assign(PARENT, {
        [`${side}Shoulder`]: 'upperChest',
        [`${side}UpperArm`]: `${side}Shoulder`,
        [`${side}LowerArm`]: `${side}UpperArm`,
        [`${side}Hand`]: `${side}LowerArm`,
        [`${side}UpperLeg`]: 'hips',
        [`${side}LowerLeg`]: `${side}UpperLeg`,
        [`${side}Foot`]: `${side}LowerLeg`,
        [`${side}Toes`]: `${side}Foot`,
    });
    for (const f of FINGERS) {
        const joints = f === 'Thumb' ? ['Metacarpal', 'Proximal', 'Distal'] : ['Proximal', 'Intermediate', 'Distal'];
        joints.forEach((j, i) => {
            PARENT[`${side}${f}${j}`] = i === 0 ? `${side}Hand` : `${side}${f}${joints[i - 1]}`;
        });
    }
}

// The nearest ancestor that this skeleton has.
export const presentParent = (bone, has) => {
    let p = PARENT[bone];
    while (p && !has(p)) p = PARENT[p];
    return p || null;
};

// Where each limb bone points in the reference pose, and which joint it points at.
const X = new THREE.Vector3(1, 0, 0);
const NX = new THREE.Vector3(-1, 0, 0);
const DOWN = new THREE.Vector3(0, -1, 0);
const AIM = {
    leftUpperArm: [X, ['leftLowerArm']],
    leftLowerArm: [X, ['leftHand']],
    leftHand: [X, ['leftMiddleProximal', 'leftRingProximal', 'leftIndexProximal']],
    rightUpperArm: [NX, ['rightLowerArm']],
    rightLowerArm: [NX, ['rightHand']],
    rightHand: [NX, ['rightMiddleProximal', 'rightRingProximal', 'rightIndexProximal']],
    leftUpperLeg: [DOWN, ['leftLowerLeg']],
    leftLowerLeg: [DOWN, ['leftFoot']],
    rightUpperLeg: [DOWN, ['rightLowerLeg']],
    rightLowerLeg: [DOWN, ['rightFoot']],
};
// Bones whose reference is their own rest pose, whatever their parents do.
const OWN_REST = new Set(['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftShoulder', 'rightShoulder', 'leftFoot', 'rightFoot', 'leftToes', 'rightToes']);

const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();

/*
 * rest: { bone: { q: world rotation, p: world position } } for the bones a skeleton has,
 * in its rest pose, in the character frame. Returns each bone's world rotation in the
 * reference T-pose.
 */
export const referencePose = (rest) => {
    const has = (b) => !!rest[b];
    const ref = {};
    for (const bone of BONES) {
        const r = rest[bone];
        if (!r) continue;
        const p = presentParent(bone, has);
        // Keep the rest pose's turn relative to the parent, on top of the parent's reference.
        const W = p ? ref[p].clone().multiply(_q.copy(rest[p].q).invert()).multiply(r.q) : r.q.clone();
        if (OWN_REST.has(bone)) W.copy(r.q);
        const aim = AIM[bone];
        if (aim) {
            const child = aim[1].find(has);
            if (child) {
                // The direction to the next joint, in the bone's own axes.
                _v.subVectors(rest[child].p, r.p).applyQuaternion(_q.copy(r.q).invert()).normalize();
                _v.applyQuaternion(W);
                if (_v.lengthSq() > 1e-8) W.premultiply(_q.setFromUnitVectors(_v, aim[0]));
            }
            // Hands: palms down, so the index finger is ahead of the little finger.
            const side = bone.startsWith('left') ? 'left' : 'right';
            if (bone.endsWith('Hand') && has(`${side}IndexProximal`) && has(`${side}LittleProximal`)) {
                _v.subVectors(rest[`${side}IndexProximal`].p, rest[`${side}LittleProximal`].p).applyQuaternion(_q.copy(r.q).invert()).applyQuaternion(W);
                const a = aim[0];
                _v.addScaledVector(a, -_v.dot(a));
                if (_v.lengthSq() > 1e-8) {
                    _v.normalize();
                    _w.set(0, 0, 1);
                    const angle = Math.atan2(_v.clone().cross(_w).dot(a), _v.dot(_w));
                    W.premultiply(_q.setFromAxisAngle(a, angle));
                }
            }
        }
        ref[bone] = W;
    }
    return ref;
};
