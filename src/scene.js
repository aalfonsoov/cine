// ============================================
//  SCENE.JS - Environment, Lights & Atmosphere
// ============================================
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

export class NihilistScene {
    constructor(scene) {
        this.scene = scene;
        this.particles = null;
        this.particleCount = 600;
        this.platform = null;
        this.nihilismLevel = 0.5;

        this._setupFog();
        this._setupLights();
        this._setupPlatform();
        this._setupParticles();
        this._setupBackground();
    }

    _setupFog() {
        this.scene.fog = new THREE.FogExp2(0x0a0a14, 0.003);
    }

    _setupLights() {
        // Key light - cold lateral
        this.keyLight = new THREE.DirectionalLight(0x8ab4f8, 3.2);
        this.keyLight.position.set(5, 8, 3);
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.width = 2048;
        this.keyLight.shadow.mapSize.height = 2048;
        this.keyLight.shadow.camera.near = 0.5;
        this.keyLight.shadow.camera.far = 50;
        this.keyLight.shadow.camera.left = -10;
        this.keyLight.shadow.camera.right = 10;
        this.keyLight.shadow.camera.top = 10;
        this.keyLight.shadow.camera.bottom = -10;
        this.keyLight.shadow.bias = -0.002;
        this.keyLight.shadow.radius = 4;
        this.scene.add(this.keyLight);

        // Fill light - soft hemisphere
        this.fillLight = new THREE.HemisphereLight(0x6fa5ff, 0x2a2a3e, 1.2);
        this.scene.add(this.fillLight);

        // Rim light - behind for silhouette separation
        this.rimLight = new THREE.PointLight(0x8a7ce7, 3.5, 25);
        this.rimLight.position.set(-3, 5, -5);
        this.scene.add(this.rimLight);

        // Ambient base
        this.ambientLight = new THREE.AmbientLight(0x3a3a5c, 1.0);
        this.scene.add(this.ambientLight);

        // Subtle front fill
        this.frontFill = new THREE.PointLight(0x8a9aff, 2.0, 20);
        this.frontFill.position.set(0, 3, 6);
        this.scene.add(this.frontFill);

        // Extra side light para más dimensión
        this.sideLight = new THREE.PointLight(0x6a8aff, 1.8, 20);
        this.sideLight.position.set(4, 4, -2);
        this.scene.add(this.sideLight);

        // Extra top light para iluminar la cabeza
        this.topLight = new THREE.PointLight(0x9ab4ff, 2.2, 18);
        this.topLight.position.set(-2, 5, 3);
        this.scene.add(this.topLight);

        // Focal blanca potente para iluminar 100% el pingüino
        this.spotLight = new THREE.SpotLight(0xffffff, 8.0, 25, Math.PI / 2.5, 0.8, 2);
        this.spotLight.position.set(0, 5, 4);
        this.spotLight.target.position.set(0, 2, 0);
        this.spotLight.castShadow = true;
        this.spotLight.shadow.mapSize.width = 2048;
        this.spotLight.shadow.mapSize.height = 2048;
        this.scene.add(this.spotLight);
        this.scene.add(this.spotLight.target);

        // Flash light directo - blanco puro ultra-potente a la cara
        this.flashLight = new THREE.DirectionalLight(0xffffff, 5.5);
        this.flashLight.position.set(0, 4, 5);
        this.flashLight.target.position.set(0, 2, 0);
        this.flashLight.castShadow = false;
        this.scene.add(this.flashLight);
        this.scene.add(this.flashLight.target);
    }

    _setupPlatform() {
        // Suelo rectangular blanco apagado mate
        const floorGeo = new THREE.BoxGeometry(105, 0.5, 105);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x8a8a8a,
            roughness: 1.0,
            metalness: 0.0,
        });
        this.platform = new THREE.Mesh(floorGeo, floorMat);
        this.platform.position.y = -0.25;
        this.platform.receiveShadow = true;
        this.scene.add(this.platform);
    }

    _setupParticles() {
        const positions = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);
        const alphas = new Float32Array(this.particleCount);

        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 30;
            positions[i * 3 + 1] = Math.random() * 15 - 2;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
            sizes[i] = Math.random() * 3 + 1;
            alphas[i] = Math.random();
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

        const material = new THREE.PointsMaterial({
            color: 0x6c7a8a,
            size: 0.06,
            transparent: true,
            opacity: 0.5,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    _setupBackground() {
        // Cubo invertido con fondo2.png - grande para que las caras queden unidas
        const textureLoader = new THREE.TextureLoader();
        const texture = textureLoader.load('img/fondo3.png');
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        // Escalar la imagen (menor valor = imagen más grande en la cara)
        texture.repeat.set(0.4, 0.4);
        texture.offset.set(0.3, 0.3);

        const cubeGeo = new THREE.BoxGeometry(105, 105, 105);
        const cubeMat = new THREE.MeshBasicMaterial({
            map: texture,
            side: THREE.BackSide,
        });
        this.skybox = new THREE.Mesh(cubeGeo, cubeMat);
        this.scene.add(this.skybox);
    }

    setNihilismLevel(level) {
        this.nihilismLevel = level;
        // Adjust fog density
        this.scene.fog.density = 0.001 + level * 0.025;
        // Adjust particle opacity
        if (this.particles) {
            this.particles.material.opacity = 0.3 + level * 0.5;
        }
        // Adjust key light intensity & color
        const cold = new THREE.Color(0x8ab4f8);
        const colder = new THREE.Color(0x4a5568);
        this.keyLight.color.copy(cold).lerp(colder, level);
        this.keyLight.intensity = 3.2 - level * 1.5;
        // Rim light intensity
        this.rimLight.intensity = 3.5 + level * 2;
        // Adjust other lights
        this.fillLight.intensity = 1.2 - level * 0.4;
        this.ambientLight.intensity = 1.0 - level * 0.3;
        this.frontFill.intensity = 2.0 - level * 0.6;
        this.sideLight.intensity = 1.8 - level * 0.5;
        this.topLight.intensity = 2.2 - level * 0.7;
        this.spotLight.intensity = 8.0 - level * 1.5;
        this.flashLight.intensity = 5.5 - level * 1.0;
    }

    update(time, delta) {
        // Animate particles - slow drift upward
        if (this.particles) {
            const pos = this.particles.geometry.attributes.position.array;
            const speed = 0.15 + this.nihilismLevel * 0.3;
            for (let i = 0; i < this.particleCount; i++) {
                pos[i * 3 + 1] += delta * speed * (0.5 + Math.sin(i) * 0.3);
                // Slight horizontal drift
                pos[i * 3] += Math.sin(time + i * 0.1) * delta * 0.05;
                pos[i * 3 + 2] += Math.cos(time + i * 0.15) * delta * 0.05;

                // Reset if too high
                if (pos[i * 3 + 1] > 13) {
                    pos[i * 3 + 1] = -2;
                    pos[i * 3] = (Math.random() - 0.5) * 30;
                    pos[i * 3 + 2] = (Math.random() - 0.5) * 30;
                }
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
        }

        // Platform subtle hover
        if (this.platform) {
            this.platform.position.y = -0.25 + Math.sin(time * 0.5) * 0.05;
        }
    }
}
