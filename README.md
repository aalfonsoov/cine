# Nihilist Penguin Experience 🐧

> Una micro-escena 3D interactiva que combina Three.js (WebGL) con CSS 3D para crear una experiencia existencial minimalista.

## Cómo ejecutar

1. **Con Live Server (VS Code):**
   - Instala la extensión "Live Server" en VS Code
   - Haz clic derecho en `index.html` → "Open with Live Server"

2. **Con Vite:**
   ```bash
   npx vite
   ```

3. **Con cualquier servidor local:**
   ```bash
   npx serve .
   # o
   python -m http.server 8000
   ```

> ⚠️ El proyecto usa ES Modules (`import`), por lo que **necesita un servidor HTTP** (no funciona abriendo el HTML directamente).

## Controles

| Acción | Resultado |
|--------|-----------|
| **Arrastrar** | Orbitar la cámara alrededor del pingüino |
| **Scroll** | Zoom in/out |
| **Hover sobre el pingüino** | Efecto de brillo/emisión |
| **Click sobre el pingüino** | Animación (shrug/facepalm/lookaway) + tarjeta nihilista 3D |
| **Slider "Nivel de nihilismo"** | Ajusta niebla, partículas, iluminación |
| **Botón "Aceptar el vacío"** | Modo blackout existencial |

## Pipeline de creación

```
Imagen base (Pingüino) → Modelo 3D (.OBJ + texturas)
                             ↓
                        Three.js (WebGL)
                             ↓
              Escena 3D + CSS3DRenderer + Post-procesado
                             ↓
                   Experiencia web interactiva
```

### Tecnologías empleadas

- **Three.js** (v0.164.1) - Motor 3D WebGL
  - `OBJLoader` + `MTLLoader` - Carga del modelo
  - `OrbitControls` - Navegación orbital
  - `EffectComposer` - Pipeline de post-procesado
  - `UnrealBloomPass` - Efecto bloom
  - `CSS3DRenderer` - Elementos DOM en espacio 3D
- **CSS 3D** - Tarjetas con `transform-style: preserve-3d` y efectos glassmorphism
- **ES Modules** - Arquitectura modular sin bundler

### Características 3D

- Iluminación cinematográfica (Key + Fill + Rim + Ambient)
- Sombras PCF suaves
- Niebla exponencial dinámica
- Partículas flotantes ("polvo existencial")
- Post-procesado: Bloom + Vignette
- Tone mapping ACES Filmic
- Animaciones procedurales (respiración, balanceo, shrug, facepalm)
- Raycasting para interacción con el modelo

## Estructura del proyecto

```
cine3D/
├── index.html            # Punto de entrada
├── README.md             # Este archivo
├── styles/
│   └── main.css          # Layout, overlay, tarjetas, animaciones CSS
├── src/
│   ├── main.js           # Setup escena, render loop, post-procesado
│   ├── scene.js          # Luces, entorno, partículas, niebla
│   ├── character.js      # Loader OBJ/MTL + animaciones procedurales
│   ├── ui.js             # CSS3DRenderer + tarjetas nihilistas + HUD
│   └── interactions.js   # Raycaster, eventos hover/click, slider
└── obj/
    └── pinguino/
        ├── 10033_Penguin_v1_iterations-2.obj    # Modelo 3D
        ├── 10033_Penguin_v1_iterations-2.mtl    # Materiales
        └── 10033_Penguin_v1_Diffuse.jpg         # Textura difusa
```

## Fuentes de assets

- **Modelo del pingüino:** 10033_Penguin_v1 (OBJ format)
- **Fuentes tipográficas:** Google Fonts (Space Mono, Inter)
- **Three.js:** CDN (jsdelivr)

## Requisitos

- Navegador moderno con soporte WebGL 2.0
- Conexión a internet (para CDN de Three.js y Google Fonts)
