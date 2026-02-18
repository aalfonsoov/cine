// ============================================
//  UI.JS - CSS3D Cards + Overlay Management
// ============================================
import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

// === NIVEL SUAVE (0-25%): chistes blandos de informática ===
const QUOTES_SOFT = [
    { quote: "Hay 10 tipos de personas: las que entienden binario y las que no.", author: "— Matemática discreta" },
    { quote: "Un buen programador mira a ambos lados antes de cruzar una calle de un solo sentido.", author: "— Doug Linder" },
    { quote: "No es un bug, es una feature no documentada.", author: "— QA Engineer" },
    { quote: "CSS es fácil hasta que necesitas centrar un div.", author: "— Frontend developer" },
    { quote: "La contraseña más segura es la que ni tú recuerdas.", author: "— Ciberseguridad 101" },
    { quote: "El hardware es lo que golpeas cuando el software falla.", author: "— Soporte técnico" },
    { quote: "En teoría, no hay diferencia entre teoría y práctica. En la práctica, sí.", author: "— Yogi Berra" },
    { quote: "Funciona en mi máquina. Case closed.", author: "— DevOps frustrado" },
    { quote: "Hay dos problemas difíciles en CS: cache invalidation, naming things y off-by-one errors.", author: "— Leon Bambrick" },
    { quote: "El WiFi del vecino siempre va más rápido.", author: "— Ley de Murphy digital" },
];

// === NIVEL MEDIO (25-70%): sarcasmo e ironía cínica ===
const QUOTES_MEDIUM = [
    { quote: "Tu código funciona, pero nadie sabe por qué. Ni tú.", author: "— Stack Overflow" },
    { quote: "Si depurar es quitar bugs, programar es ponerlos.", author: "— Edsger Dijkstra" },
    { quote: "El mejor código es el que nunca se escribe.", author: "— Clean Code" },
    { quote: "La IA no va a reemplazarte. Alguien que sepa usar IA sí.", author: "— LinkedIn, 2025" },
    { quote: "Un SELECT * no hace daño... hasta que la tabla tiene 50 millones de filas.", author: "— DBA traumatizado" },
    { quote: "Todos los frameworks mueren. Solo jQuery es eterno.", author: "— Veterano del frontend" },
    { quote: "Tu código legacy es el código de otro que ya se fue y no dejó documentación.", author: "— CTO llorando" },
    { quote: "El verdadero full-stack es debuggear a las 3am sin saber si el error es del front o del back.", author: "— Ingeniero quemado" },
    { quote: "Cada vez que escribes !important, un ingeniero de CSS pierde un año de vida.", author: "— W3C" },
    { quote: "Lo peor de ser senior es que ya no puedes culpar a nadie.", author: "— Tech Lead" },
];

// === PICARDÍA MÁXIMA (70-100%): nihilismo brutal, sin filtro ===
const QUOTES_BRUTAL = [
    { quote: "Tu código morirá cuando mueran los servidores. Los servidores morirán cuando muera la civilización.", author: "— El universo" },
    { quote: "Debuggeas como si el programa importara. No importa.", author: "— El vacío" },
    { quote: "El universo no compila. No hay errores. No hay nada.", author: "— /dev/null" },
    { quote: "Nada de lo que programes sobrevivirá a la muerte térmica del universo.", author: "— Termodinámica" },
    { quote: "Cada commit es un grito al vacío. El vacío nunca hace pull.", author: "— Git existencial" },
    { quote: "Eres un proceso temporal en un servidor que nadie administra.", author: "— root@void" },
    { quote: "Tu deploy a producción no importa. La producción es una ilusión.", author: "— SRE nihilista" },
    { quote: "Optimizas código para ahorrar milisegundos en un universo de 13.800 millones de años.", author: "— Perspectiva cósmica" },
    { quote: "Toda tu carrera se reduce a mover píxeles que nadie recordará.", author: "— Diseñador existencial" },
    { quote: "¿Agile? ¿Waterfall? Da igual. Todo fluye hacia el mismo vacío.", author: "— Scrum Master iluminado" },
    { quote: "Escribes tests para código que no debería existir, en un mundo que tampoco debería.", author: "— QA del abismo" },
    { quote: "La nube es solo el ordenador de otro. Y ese otro tampoco sabe por qué existe.", author: "— AWS del nihilismo" },
];

export class NihilistUI {
    constructor(camera, container) {
        this.camera = camera;
        this.activeCards = [];
        this.usedQuotes = new Set();
        this.maxCards = 3;
        this.lastSpawnZone = -1;
        this.nihilismLevel = 0; // 0 to 100

        // Spawn zones around the penguin (avoid center/front to not block it)
        // Each zone: [angle in radians, radius, height]
        this.spawnZones = [
            { angle: -Math.PI * 0.75, radius: 4.0, height: 5.5 },   // back-left
            { angle: Math.PI * 0.75,  radius: 4.5, height: 6.5 },   // back-right
            { angle: -Math.PI * 0.45, radius: 3.5, height: 7.0 },   // left
            { angle: Math.PI * 0.45,  radius: 3.5, height: 5.0 },   // right
            { angle: Math.PI,         radius: 5.0, height: 6.0 },   // behind
            { angle: -Math.PI * 0.6,  radius: 4.2, height: 7.5 },   // upper-left
            { angle: Math.PI * 0.6,   radius: 4.2, height: 7.5 },   // upper-right
        ];

        // Setup CSS3D renderer
        this.css3dRenderer = new CSS3DRenderer();
        this.css3dRenderer.setSize(window.innerWidth, window.innerHeight);
        this.css3dRenderer.domElement.style.position = 'absolute';
        this.css3dRenderer.domElement.style.top = '0';
        this.css3dRenderer.domElement.style.left = '0';
        this.css3dRenderer.domElement.style.pointerEvents = 'none';
        container.appendChild(this.css3dRenderer.domElement);

        // CSS3D scene (shares camera with WebGL)
        this.css3dScene = new THREE.Scene();

        this._handleResize();
        window.addEventListener('resize', () => this._handleResize());
    }

    _handleResize() {
        this.css3dRenderer.setSize(window.innerWidth, window.innerHeight);
    }

    setNihilismLevel(level) {
        this.nihilismLevel = level; // 0 to 100
    }

    _getActiveQuotePool() {
        if (this.nihilismLevel < 25) return QUOTES_SOFT;
        if (this.nihilismLevel > 70) return QUOTES_BRUTAL;
        return QUOTES_MEDIUM;
    }

    _getRandomQuote() {
        const pool = this._getActiveQuotePool();
        const available = pool.filter((_, i) => !this.usedQuotes.has(this.nihilismLevel + '_' + i));
        if (available.length === 0) {
            this.usedQuotes.clear();
            return this._getRandomQuote();
        }
        const idx = pool.indexOf(available[Math.floor(Math.random() * available.length)]);
        this.usedQuotes.add(this.nihilismLevel + '_' + idx);
        return pool[idx];
    }

    spawnCard(modelPosition) {
        // Remove oldest card if at max
        if (this.activeCards.length >= this.maxCards) {
            this._removeOldestCard();
        }

        const quoteData = this._getRandomQuote();

        // Create DOM element
        const card = document.createElement('div');
        card.className = 'thought-card';
        card.innerHTML = `
            <div class="quote">"${quoteData.quote}"</div>
            <div class="author">${quoteData.author}</div>
        `;

        // Create CSS3D object
        const css3dObj = new CSS3DObject(card);

        // Pick a spawn zone different from the last one
        let zoneIdx;
        do {
            zoneIdx = Math.floor(Math.random() * this.spawnZones.length);
        } while (zoneIdx === this.lastSpawnZone && this.spawnZones.length > 1);
        this.lastSpawnZone = zoneIdx;

        const zone = this.spawnZones[zoneIdx];
        const angle = zone.angle + (Math.random() - 0.5) * 0.25;
        const radius = zone.radius + (Math.random() - 0.5) * 0.5;
        const height = zone.height + (Math.random() - 0.5) * 0.5;

        css3dObj.position.set(
            modelPosition.x + Math.cos(angle) * radius,
            modelPosition.y + height,
            modelPosition.z + Math.sin(angle) * radius
        );

        // Golden ratio scale: base scale adjusted by distance for legibility
        const PHI = 1.618;
        const scaleFactor = 0.01 * PHI + radius * 0.002;
        css3dObj.scale.set(scaleFactor, scaleFactor, scaleFactor);

        // Store creation time for auto-removal
        css3dObj.userData.createdAt = performance.now();
        css3dObj.userData.lifetime = 5000 + Math.random() * 3000;
        css3dObj.userData.domElement = card;
        css3dObj.userData.baseY = modelPosition.y + height;

        this.css3dScene.add(css3dObj);
        this.activeCards.push(css3dObj);
    }

    _removeOldestCard() {
        if (this.activeCards.length === 0) return;
        const oldest = this.activeCards.shift();
        oldest.userData.domElement.classList.add('fading');
        setTimeout(() => {
            this.css3dScene.remove(oldest);
        }, 600);
    }

    removeAllCards() {
        while (this.activeCards.length > 0) {
            this._removeOldestCard();
        }
    }

    update(time) {
        const now = performance.now();

        // Update card positions (billboard toward camera + float animation)
        for (let i = this.activeCards.length - 1; i >= 0; i--) {
            const card = this.activeCards[i];

            // Posición fija alrededor del pingüino
            card.position.y = card.userData.baseY;

            // Billboard: face camera
            card.lookAt(this.camera.position);

            // Auto-remove expired cards
            if (now - card.userData.createdAt > card.userData.lifetime) {
                card.userData.domElement.classList.add('fading');
                setTimeout(() => {
                    this.css3dScene.remove(card);
                }, 600);
                this.activeCards.splice(i, 1);
            }
        }

        // Render CSS3D
        this.css3dRenderer.render(this.css3dScene, this.camera);
    }
}

// === HUD SETUP ===
export function setupHUD() {
    const overlay = document.getElementById('hud-overlay');
    overlay.innerHTML = `
        <div class="nihilism-panel">
            <label>Nivel de nihilismo</label>
            <input type="range" id="nihilism-slider" min="0" max="100" value="0">
            <div class="nihilism-value" id="nihilism-value">0%</div>
        </div>

        <button class="void-btn" id="void-btn">Aceptar el vacío</button>
    `;
}
