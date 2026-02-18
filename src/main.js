// ============================================
//  MAIN.JS - Entry Point: Scene Setup & Render Loop
// ============================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

import { NihilistScene } from './scene.js';
import { PenguinCharacter } from './character.js';
import { NihilistUI, setupHUD } from './ui.js';
import { InteractionManager } from './interactions.js';

// === GLOBALS ===
let renderer, scene, camera, composer;
let controls;
let nihilistScene, penguin, nihilistUI, interactions;
let clock;

// === VIGNETTE SHADER ===
const VignetteShader = {
    uniforms: {
        tDiffuse: { value: null },
        offset: { value: 1.0 },
        darkness: { value: 1.2 },
    },
    vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float offset;
        uniform float darkness;
        varying vec2 vUv;
        void main() {
            vec4 texel = texture2D(tDiffuse, vUv);
            vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
            float vignette = 1.0 - dot(uv, uv);
            texel.rgb *= smoothstep(0.0, 1.0, vignette * darkness);
            gl_FragColor = texel;
        }
    `,
};

// === INIT ===
function init() {
    clock = new THREE.Clock();

    // --- Renderer ---
    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.8;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // --- Scene ---
    scene = new THREE.Scene();

    // --- Camera ---
    camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );
    // Cámara elevada apuntando a la cara del pingüino
    camera.position.set(0, 5.5, 16);
    camera.lookAt(0, 3, 0);

    // --- Controls ---
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.target.set(0, 3, 0);
    controls.minDistance = 8;
    controls.maxDistance = 25;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;

    // --- Post-processing ---
    composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.2,   // strength
        0.6,   // radius
        0.85   // threshold
    );
    composer.addPass(bloomPass);

    const vignettePass = new ShaderPass(VignetteShader);
    vignettePass.uniforms.offset.value = 0.95;
    vignettePass.uniforms.darkness.value = 1.4;
    composer.addPass(vignettePass);

    // --- Environment ---
    nihilistScene = new NihilistScene(scene);

    // --- HUD ---
    setupHUD();

    // --- UI (CSS3D) ---
    nihilistUI = new NihilistUI(camera, document.getElementById('css3d-container'));

    // --- Character ---
    penguin = new PenguinCharacter(scene, (model) => {
        // Model loaded callback
        hideLoadingScreen();

        // --- Interactions (need model loaded) ---
        interactions = new InteractionManager(
            camera, renderer, penguin, nihilistUI, nihilistScene
        );
    });

    // --- Loading progress ---
    window.addEventListener('model-progress', (e) => {
        const bar = document.querySelector('.loader-bar-fill');
        if (bar) bar.style.width = Math.min(e.detail, 100) + '%';
    });

    // --- Resize ---
    window.addEventListener('resize', onResize);

    // --- Start loop ---
    animate();
}

function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        // Fill bar to 100% first
        const bar = document.querySelector('.loader-bar-fill');
        if (bar) bar.style.width = '100%';
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            setTimeout(() => loadingScreen.remove(), 1500);
        }, 500);
    }
}

function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

// === RENDER LOOP ===
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // Update controls
    controls.update();

    // Update scene (particles, platform, etc.)
    nihilistScene.update(elapsed, delta);

    // Update character
    penguin.update(elapsed, delta);

    // Update UI (CSS3D cards)
    nihilistUI.update(elapsed);

    // Update interactions
    if (interactions) interactions.update();

    // Render with post-processing
    composer.render();
}

// === START ===
init();
