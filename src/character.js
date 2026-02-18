// ============================================
//  CHARACTER.JS - Penguin Loader & Procedural Animations
// ============================================
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';

export class PenguinCharacter {
    constructor(scene, onLoaded) {
        this.scene = scene;
        this.model = null;
        this.onLoaded = onLoaded;
        this.animState = 'idle'; // idle | shrug | facepalm
        this.animTimer = 0;
        this.animDuration = 0;
        this.idleTime = 0;
        this.originalPositions = {};
        this.isHovered = false;

        this._load();
    }

    _load() {
        const mtlLoader = new MTLLoader();
        mtlLoader.setPath('obj/pinguino/');
        mtlLoader.load('10033_Penguin_v1_iterations-2.mtl', (materials) => {
            materials.preload();

            // Enhance materials for PBR-like look
            Object.values(materials.materials).forEach(mat => {
                mat.roughness = 0.6;
                mat.metalness = 0.1;
                mat.side = THREE.DoubleSide;
            });

            const objLoader = new OBJLoader();
            objLoader.setMaterials(materials);
            objLoader.setPath('obj/pinguino/');
            objLoader.load('10033_Penguin_v1_iterations-2.obj', (object) => {
                this.model = object;

                // Scale and position the model
                const box = new THREE.Box3().setFromObject(object);
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 4.5 / maxDim;
                object.scale.set(scale, scale, scale);

                // Center and place on platform
                const boxAfter = new THREE.Box3().setFromObject(object);
                const center = boxAfter.getCenter(new THREE.Vector3());
                object.position.x -= center.x;
                object.position.z -= center.z;
                object.position.y -= boxAfter.min.y; // sit on ground

                // Rotate to face camera (OBJ models often face wrong direction)
                object.rotation.x = -Math.PI / 2;

                // Enable shadows
                object.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        // Store original material for hover effect
                        child.userData.originalMaterial = child.material;
                    }
                });

                this.scene.add(object);

                if (this.onLoaded) this.onLoaded(object);
            },
            (xhr) => {
                // Progress callback
                const percent = (xhr.loaded / (xhr.total || 1)) * 100;
                window.dispatchEvent(new CustomEvent('model-progress', { detail: percent }));
            },
            (error) => {
                console.error('Error loading penguin model:', error);
            });
        });
    }

    getModel() {
        return this.model;
    }

    playAnimation(name) {
        if (!this.model) return;
        this.animState = name;
        this.animTimer = 0;
        switch (name) {
            case 'shrug':
                this.animDuration = 2.0;
                break;
            case 'facepalm':
                this.animDuration = 2.5;
                break;
            case 'lookaway':
                this.animDuration = 1.8;
                break;
            default:
                this.animState = 'idle';
                this.animDuration = 0;
        }
    }

    setHovered(val) {
        this.isHovered = val;
    }

    update(time, delta) {
        if (!this.model) return;

        this.idleTime += delta;

        if (this.animState !== 'idle') {
            this.animTimer += delta;
            if (this.animTimer >= this.animDuration) {
                this.animState = 'idle';
                this.animTimer = 0;
            }
        }

        // === IDLE ANIMATION: breathing + swaying ===
        const breathe = Math.sin(time * 1.2) * 0.015;
        const sway = Math.sin(time * 0.6) * 0.02;

        let extraY = 0;
        let extraRotZ = 0;
        let extraRotY = 0;
        let scaleOffset = 0;

        switch (this.animState) {
            case 'shrug': {
                const t = this.animTimer / this.animDuration;
                const ease = Math.sin(t * Math.PI); // up and back
                extraY = ease * 0.15;
                scaleOffset = ease * 0.03;
                extraRotZ = ease * 0.08 * Math.sin(t * Math.PI * 4);
                break;
            }
            case 'facepalm': {
                const t = this.animTimer / this.animDuration;
                const ease = t < 0.3 ? t / 0.3 : (1 - (t - 0.3) / 0.7);
                extraRotZ = ease * 0.12;
                extraY = -ease * 0.1;
                break;
            }
            case 'lookaway': {
                const t = this.animTimer / this.animDuration;
                const ease = Math.sin(t * Math.PI);
                extraRotY = ease * 0.4;
                break;
            }
        }

        // Apply transforms
        this.model.position.y = breathe + extraY;
        this.model.rotation.z = sway + extraRotZ;
        this.model.rotation.y = extraRotY;

        // Scale breathing
        const baseScale = this.model.scale.x; // uniform
        const s = baseScale + breathe * 0.3 + scaleOffset;
        // Only adjust Y for breathing feel (handled via position mostly)

        // Hover glow effect
        if (this.isHovered) {
            this.model.traverse((child) => {
                if (child.isMesh && child.material) {
                    if (!child.material._emissiveOriginal) {
                        child.material._emissiveOriginal = child.material.emissive ? child.material.emissive.clone() : new THREE.Color(0);
                    }
                    child.material.emissive = new THREE.Color(0x2a3a5c);
                    child.material.emissiveIntensity = 0.3 + Math.sin(time * 3) * 0.15;
                }
            });
        } else {
            this.model.traverse((child) => {
                if (child.isMesh && child.material && child.material._emissiveOriginal) {
                    child.material.emissive.copy(child.material._emissiveOriginal);
                    child.material.emissiveIntensity = 0;
                }
            });
        }
    }
}
