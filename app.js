/**
 * Tikitoki - Main Application
 * Interactive 3D Generative Design Tool
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

import { createMeshGroup, createGeometry, generatePositions } from './generators.js';
import { applyMovement } from './movements.js';
import { createMaterial, updateMaterialColors } from './styles.js';

// ============================================
// APP STATE
// ============================================

const state = {
    shape: 'sphere',
    structure: 'spiral',
    movement: 'rotate',
    style: 'neon',
    count: 25,
    scale: 1.0,
    speed: 1.0,
    spacing: 2.0,
    primaryColor: '#00ffff',
    secondaryColor: '#ff00ff',
    bgIntensity: 0
};

// ============================================
// THREE.JS SETUP
// ============================================

let scene, camera, renderer, controls, composer, bloomPass;
let meshGroup = null;
let clock = new THREE.Clock();
let frameCount = 0;
let lastFpsUpdate = 0;

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);

    // Camera
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 3, 10);

    // Renderer
    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 50;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.5;

    // Lighting
    setupLighting();

    // Post-processing
    setupPostProcessing();

    // Create initial meshes
    createScene();

    // Event listeners
    window.addEventListener('resize', onResize);
    setupUIControls();

    // Hide loader
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 1800);

    // Start animation
    animate();
}

function setupLighting() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambient);

    // Main directional light
    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 10, 5);
    scene.add(mainLight);

    // Accent lights
    const cyanLight = new THREE.PointLight(0x00ffff, 2, 30);
    cyanLight.position.set(-10, 5, -10);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xff00ff, 2, 30);
    magentaLight.position.set(10, -5, 10);
    scene.add(magentaLight);

    // Environment map for reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x111122);

    // Add gradient lights to env scene
    const envLight1 = new THREE.PointLight(0x00ffff, 5);
    envLight1.position.set(10, 10, 10);
    envScene.add(envLight1);

    const envLight2 = new THREE.PointLight(0xff00ff, 5);
    envLight2.position.set(-10, -10, -10);
    envScene.add(envLight2);

    const envMap = pmremGenerator.fromScene(envScene).texture;
    scene.environment = envMap;
    pmremGenerator.dispose();
}

function setupPostProcessing() {
    composer = new EffectComposer(renderer);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.8,  // strength
        0.4,  // radius
        0.85  // threshold
    );
    composer.addPass(bloomPass);
}

// ============================================
// SCENE MANAGEMENT
// ============================================

function createScene() {
    // Remove old meshes
    if (meshGroup) {
        scene.remove(meshGroup);
        meshGroup.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (obj.material.map) obj.material.map.dispose();
                obj.material.dispose();
            }
        });
    }

    // Create material
    const material = createMaterial(
        state.style,
        state.primaryColor,
        state.secondaryColor
    );

    // Create mesh group
    meshGroup = createMeshGroup(
        state.shape,
        state.structure,
        state.count,
        state.scale,
        state.spacing,
        material
    );

    scene.add(meshGroup);

    // Update object counter
    updateObjectCount();
}

function updateObjectCount() {
    const count = meshGroup ? meshGroup.children.length : 0;
    document.getElementById('object-counter').textContent = count;
}

// ============================================
// ANIMATION
// ============================================

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();
    const delta = clock.getDelta();

    // Update controls
    controls.update();

    // Apply movement
    if (meshGroup) {
        applyMovement(meshGroup, state.movement, time, state.speed);
    }

    // Render with post-processing
    composer.render();

    // FPS counter
    frameCount++;
    if (time - lastFpsUpdate >= 0.5) {
        const fps = Math.round(frameCount / (time - lastFpsUpdate));
        document.getElementById('fps-counter').textContent = fps;
        frameCount = 0;
        lastFpsUpdate = time;
    }
}

// ============================================
// EVENT HANDLERS
// ============================================

function onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    composer.setSize(width, height);
}

function setupUIControls() {
    // Dropdowns
    document.getElementById('shape-select').addEventListener('change', (e) => {
        state.shape = e.target.value;
        createScene();
    });

    document.getElementById('structure-select').addEventListener('change', (e) => {
        state.structure = e.target.value;
        createScene();
    });

    document.getElementById('movement-select').addEventListener('change', (e) => {
        state.movement = e.target.value;
    });

    document.getElementById('style-select').addEventListener('change', (e) => {
        state.style = e.target.value;
        createScene();
    });

    // Sliders
    const countSlider = document.getElementById('count-slider');
    const countValue = document.getElementById('count-value');
    countSlider.addEventListener('input', (e) => {
        state.count = parseInt(e.target.value);
        countValue.textContent = state.count;
    });
    countSlider.addEventListener('change', () => createScene());

    const scaleSlider = document.getElementById('scale-slider');
    const scaleValue = document.getElementById('scale-value');
    scaleSlider.addEventListener('input', (e) => {
        state.scale = parseFloat(e.target.value);
        scaleValue.textContent = state.scale.toFixed(1);
        createScene();
    });

    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    speedSlider.addEventListener('input', (e) => {
        state.speed = parseFloat(e.target.value);
        speedValue.textContent = state.speed.toFixed(1);
    });

    const spacingSlider = document.getElementById('spacing-slider');
    const spacingValue = document.getElementById('spacing-value');
    spacingSlider.addEventListener('input', (e) => {
        state.spacing = parseFloat(e.target.value);
        spacingValue.textContent = state.spacing.toFixed(1);
    });
    spacingSlider.addEventListener('change', () => createScene());

    // Colors
    document.getElementById('color-primary').addEventListener('input', (e) => {
        state.primaryColor = e.target.value;
        createScene();
    });

    document.getElementById('color-secondary').addEventListener('input', (e) => {
        state.secondaryColor = e.target.value;
        createScene();
    });

    // Background
    const bgSlider = document.getElementById('bg-slider');
    const bgValue = document.getElementById('bg-value');
    bgSlider.addEventListener('input', (e) => {
        state.bgIntensity = parseInt(e.target.value);
        bgValue.textContent = state.bgIntensity + '%';
        const intensity = state.bgIntensity / 100;
        scene.background = new THREE.Color().setHSL(0, 0, intensity * 0.1);
    });

    // Buttons
    document.getElementById('btn-randomize').addEventListener('click', randomize);
    document.getElementById('btn-screenshot').addEventListener('click', takeScreenshot);
    document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
    document.getElementById('btn-toggle-panel').addEventListener('click', togglePanel);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function randomize() {
    const shapes = ['sphere', 'cube', 'torus', 'icosahedron', 'octahedron', 'cone', 'cylinder', 'torusKnot'];
    const structures = ['single', 'grid', 'spiral', 'ring', 'sphere-formation', 'random', 'helix', 'wave'];
    const movements = ['rotate', 'wave', 'pulse', 'orbit', 'float', 'chaos', 'breathe', 'spiral-motion'];
    const stylesList = ['neon', 'wireframe', 'holographic', 'glass', 'metallic', 'gradient', 'flat', 'chrome'];

    state.shape = shapes[Math.floor(Math.random() * shapes.length)];
    state.structure = structures[Math.floor(Math.random() * structures.length)];
    state.movement = movements[Math.floor(Math.random() * movements.length)];
    state.style = stylesList[Math.floor(Math.random() * stylesList.length)];
    state.count = Math.floor(Math.random() * 150) + 10;
    state.scale = 0.3 + Math.random() * 2;
    state.speed = 0.3 + Math.random() * 2;
    state.spacing = 1 + Math.random() * 3;

    // Random colors
    state.primaryColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    state.secondaryColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

    // Update UI
    document.getElementById('shape-select').value = state.shape;
    document.getElementById('structure-select').value = state.structure;
    document.getElementById('movement-select').value = state.movement;
    document.getElementById('style-select').value = state.style;
    document.getElementById('count-slider').value = state.count;
    document.getElementById('count-value').textContent = state.count;
    document.getElementById('scale-slider').value = state.scale;
    document.getElementById('scale-value').textContent = state.scale.toFixed(1);
    document.getElementById('speed-slider').value = state.speed;
    document.getElementById('speed-value').textContent = state.speed.toFixed(1);
    document.getElementById('spacing-slider').value = state.spacing;
    document.getElementById('spacing-value').textContent = state.spacing.toFixed(1);
    document.getElementById('color-primary').value = state.primaryColor;
    document.getElementById('color-secondary').value = state.secondaryColor;

    createScene();
}

function takeScreenshot() {
    // Render at higher resolution
    const originalPixelRatio = renderer.getPixelRatio();
    renderer.setPixelRatio(2);
    composer.render();

    const link = document.createElement('a');
    link.download = `tikitoki-${Date.now()}.png`;
    link.href = renderer.domElement.toDataURL('image/png');
    link.click();

    renderer.setPixelRatio(originalPixelRatio);
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

function togglePanel() {
    const panel = document.querySelector('.control-panel');
    const btn = document.getElementById('btn-toggle-panel');
    panel.classList.toggle('collapsed');
    btn.textContent = panel.classList.contains('collapsed') ? '+' : '−';
}

// ============================================
// INITIALIZE
// ============================================

init();
