import * as THREE from 'three';
import { WATER } from './world';
import { clamp, damp, angleDamp } from './noise';

/*
 * The camera: behind and above you in third person (drag, or click for mouse look, and
 * scroll to zoom), at your eyes in first person, behind the vehicle when driving.
 * It never goes into the ground, and drifts slowly over the valley before you start.
 */
export class CameraRig {
    constructor(camera, game) {
        this.camera = camera;
        this.game = game;
        this.yaw = Math.PI;
        this.pitch = 0.18;
        this.dist = 6.5;
        this.target = new THREE.Vector3();
        this.smoothTarget = new THREE.Vector3();
        this.attract = 0;
        this.first = false;
        this.tmp = new THREE.Vector3();
        this.followLag = 0;
    }

    snap() {
        this.smoothTarget.copy(this.game.player.pos).add(new THREE.Vector3(0, 1.55, 0));
    }

    update(dt, input, mode) {
        if (!Number.isFinite(this.yaw)) this.yaw = 0;
        if (!Number.isFinite(this.pitch)) this.pitch = 0.15;
        const g = this.game;
        const cam = this.camera;
        if (mode === 'attract') {
            // Before starting: a slow circle over the village, looking at the valley.
            this.attract += dt * (g.reduced ? 0 : 0.03);
            const a = this.attract + 0.9;
            const r = 95;
            cam.position.set(Math.cos(a) * r + 20, 0, Math.sin(a) * r + 40);
            const gy = g.world.heightAt(cam.position.x, cam.position.z);
            cam.position.y = Math.max(gy + 9, 16) + Math.sin(this.attract * 0.7) * 2;
            // Look out over the valley to the mountains, with plenty of sky.
            const la = a + Math.PI + 0.55;
            cam.lookAt(cam.position.x + Math.cos(la) * 400, cam.position.y + 30, cam.position.z + Math.sin(la) * 400);
            return;
        }
        const p = g.player;
        const vehicle = g.vehicle;
        this.yaw -= input.look.x;
        this.pitch = clamp(this.pitch + input.look.y, -1.35, 1.35);
        this.dist = clamp(this.dist + input.zoom * (this.dist * 0.15), 2.2, 22);
        const looking = performance.now() - input.lastLook < 1200;

        if (vehicle && !looking) {
            // Swing round behind the vehicle when you are not looking around yourself.
            if (vehicle.speed > 1.5) this.yaw = angleDamp(this.yaw, vehicle.yaw, 2.2, dt);
            this.pitch = damp(this.pitch, 0.2, 1.5, dt);
        }

        if (this.first) {
            if (vehicle) vehicle.seatWorld(this.tmp, true);
            else {
                const eye = p.mode === 'swim' ? 0.35 : p.mode === 'fly' ? 1.45 : 1.62;
                this.tmp.set(p.pos.x, p.pos.y + eye, p.pos.z);
            }
            cam.position.copy(this.tmp);
            const cp = Math.cos(this.pitch);
            cam.lookAt(this.tmp.x + Math.sin(this.yaw) * cp, this.tmp.y - Math.sin(this.pitch), this.tmp.z + Math.cos(this.yaw) * cp);
            return;
        }

        const lift = vehicle ? (vehicle.kind === 'boat' ? 1.6 : 2.0) : p.mode === 'swim' ? 0.4 : 1.55;
        const base = vehicle ? vehicle.pos : p.pos;
        this.target.set(base.x, base.y + lift, base.z);
        this.smoothTarget.x = damp(this.smoothTarget.x, this.target.x, 14, dt);
        this.smoothTarget.z = damp(this.smoothTarget.z, this.target.z, 14, dt);
        this.smoothTarget.y = damp(this.smoothTarget.y, this.target.y, 9, dt);
        if (this.smoothTarget.distanceTo(this.target) > 30) this.smoothTarget.copy(this.target);
        const dist = vehicle ? Math.max(this.dist, vehicle.kind === 'boat' ? 8 : 7.5) : this.dist + (p.mode === 'fly' ? 2.5 : 0);
        const cp = Math.cos(this.pitch);
        let x = this.smoothTarget.x - Math.sin(this.yaw) * cp * dist;
        let z = this.smoothTarget.z - Math.cos(this.yaw) * cp * dist;
        let y = this.smoothTarget.y + Math.sin(this.pitch) * dist;
        // Don't go through walls: pull in to the first solid thing between you and the camera.
        if (!vehicle || vehicle.kind === 'truck') {
            const probe = { x: 0, z: 0 };
            for (let i = 1; i <= 8; i++) {
                const t = i / 8;
                probe.x = this.smoothTarget.x + (x - this.smoothTarget.x) * t;
                probe.z = this.smoothTarget.z + (z - this.smoothTarget.z) * t;
                const py = this.smoothTarget.y + (y - this.smoothTarget.y) * t;
                if (t * dist > (vehicle ? 2.5 : 0.6) && g.colliders.insideWall(probe.x, probe.z, py)) {
                    const k = Math.max(0.12, (i - 1) / 8);
                    x = this.smoothTarget.x + (x - this.smoothTarget.x) * k;
                    z = this.smoothTarget.z + (z - this.smoothTarget.z) * k;
                    y = this.smoothTarget.y + (y - this.smoothTarget.y) * k;
                    break;
                }
            }
        }
        // Stay above the ground and out of the water.
        const ground = g.world.heightAt(x, z);
        const floor = Math.max(ground + 0.45, p.mode === 'swim' || vehicle?.kind === 'boat' ? WATER + 0.35 : -100);
        if (y < floor) y = floor;
        cam.position.set(x, y, z);
        cam.lookAt(this.smoothTarget.x, this.smoothTarget.y + 0.2, this.smoothTarget.z);
    }

    // The direction the camera faces, for moving relative to it.
    facing() {
        return this.yaw;
    }
}
