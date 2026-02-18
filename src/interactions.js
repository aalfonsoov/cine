// ============================================
//  INTERACTIONS.JS - Raycaster, Events & Controls
// ============================================
import * as THREE from 'three';

export class InteractionManager {
    constructor(camera, renderer, penguin, nihilistUI, nihilistScene) {
        this.camera = camera;
        this.renderer = renderer;
        this.penguin = penguin;
        this.nihilistUI = nihilistUI;
        this.nihilistScene = nihilistScene;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isHovering = false;
        this.clickCooldown = false;
        this.voidMode = false;

        this.animationNames = ['shrug', 'facepalm', 'lookaway'];
        this.animIndex = 0;

        this._setupEvents();
    }

    _setupEvents() {
        const canvas = this.renderer.domElement;

        // Mouse move for hover detection
        canvas.addEventListener('mousemove', (e) => this._onMouseMove(e));

        // Click for interaction
        canvas.addEventListener('click', (e) => this._onClick(e));

        // Touch support
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                const touch = e.touches[0];
                this._updateMouse(touch.clientX, touch.clientY);
            }
        }, { passive: true });

        canvas.addEventListener('touchend', (e) => {
            this._checkInteraction(true);
        });

        // Nihilism slider
        document.addEventListener('input', (e) => {
            if (e.target.id === 'nihilism-slider') {
                const val = parseInt(e.target.value);
                document.getElementById('nihilism-value').textContent = val + '%';
                this.nihilistScene.setNihilismLevel(val / 100);
                this.nihilistUI.setNihilismLevel(val);
            }
        });

        // Void button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'void-btn') {
                this._toggleVoidMode();
            }
        });
    }

    _updateMouse(clientX, clientY) {
        this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;
    }

    _onMouseMove(e) {
        this._updateMouse(e.clientX, e.clientY);
        this._checkInteraction(false);
    }

    _onClick(e) {
        this._updateMouse(e.clientX, e.clientY);
        this._checkInteraction(true);
    }

    _checkInteraction(isClick) {
        const model = this.penguin.getModel();
        if (!model) return;

        this.raycaster.setFromCamera(this.mouse, this.camera);

        const meshes = [];
        model.traverse((child) => {
            if (child.isMesh) meshes.push(child);
        });

        const intersects = this.raycaster.intersectObjects(meshes, false);

        if (intersects.length > 0) {
            // Hovering over penguin
            if (!this.isHovering) {
                this.isHovering = true;
                this.penguin.setHovered(true);
                this.renderer.domElement.style.cursor = 'pointer';
            }

            if (isClick && !this.clickCooldown) {
                this._triggerInteraction(model);
            }
        } else {
            if (this.isHovering) {
                this.isHovering = false;
                this.penguin.setHovered(false);
                this.renderer.domElement.style.cursor = 'default';
            }
        }
    }

    _triggerInteraction(model) {
        // Play next animation
        const animName = this.animationNames[this.animIndex];
        this.penguin.playAnimation(animName);
        this.animIndex = (this.animIndex + 1) % this.animationNames.length;

        // Spawn nihilist card
        const pos = new THREE.Vector3();
        model.getWorldPosition(pos);
        this.nihilistUI.spawnCard(pos);

        // Cooldown to prevent spam
        this.clickCooldown = true;
        setTimeout(() => {
            this.clickCooldown = false;
        }, 1200);
    }

    _toggleVoidMode() {
        this.voidMode = !this.voidMode;
        const btn = document.getElementById('void-btn');
        const blackout = document.getElementById('blackout-overlay');

        if (this.voidMode) {
            btn.classList.add('active');
            btn.textContent = 'Rechazar el vacío';
            blackout.classList.add('active');
            this.nihilistUI.removeAllCards();

            // Reproducir efecto de sonido
            const audio = new Audio('sonido/vacio.mp3');
            audio.play().catch(e => console.warn('No se pudo reproducir vacio.mp3:', e));
        } else {
            btn.classList.remove('active');
            btn.textContent = 'Aceptar el vacío';
            blackout.classList.remove('active');
        }
    }

    update() {
        // Continuous hover check is done via mousemove events
    }
}
