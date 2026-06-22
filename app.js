import * as THREE from 'https://cdn.skypack.dev/three@0.129.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.skypack.dev/three@0.129.0/examples/jsm/loaders/GLTFLoader.js';

const scene = new THREE.Scene();

// ❌ REMOVE QUALQUER NEBLINA
scene.fog = null;

// CAMERA
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.z = 9;

// RENDERER
const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;

// fundo limpo
renderer.setClearColor(0x000000, 0);

document.getElementById('container3D').appendChild(renderer.domElement);

// PIVOT
const pivot = new THREE.Group();
scene.add(pivot);

// MOUSE
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

document.addEventListener('touchmove', (event) => {
    if (event.touches.length > 0) {
        mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
});

// RESIZE
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// =========================
// LUZES (SEM NEBLINA)
// =========================

// luz ambiente fraca (evita “washout”)
scene.add(new THREE.AmbientLight(0xffffff, 0.6));

// luz principal mais controlada
const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
keyLight.position.set(10, 10, 10);
scene.add(keyLight);

// rim light suave
const rimLight = new THREE.DirectionalLight(0x66aaff, 0.8);
rimLight.position.set(-10, 5, -10);
scene.add(rimLight);

// =========================
// ✨ PARTÍCULAS LIMPAS
// =========================

const particlesCount = 1200;

const positions = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3)
);

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.12,
    color: new THREE.Color(0x66aaff),
    transparent: true,
    opacity: 0.25, // 🔥 SEM NEBLINA
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

// =========================
// LOADER GLB
// =========================

const loader = new GLTFLoader();

let avatar;
let mixer;

loader.load('./assets/ikran.avatar.glb', (gltf) => {

    avatar = gltf.scene;
    pivot.add(avatar);

    avatar.scale.set(2.8, 2.8, 2.8);
    avatar.position.set(0, -1.5, 0);

    avatar.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) child.material.needsUpdate = true;
        }
    });

    mixer = new THREE.AnimationMixer(avatar);

    if (gltf.animations && gltf.animations.length > 0) {
        mixer.clipAction(gltf.animations[0]).play();
    }
});

// =========================
// ANIMAÇÃO
// =========================

function animate() {
    requestAnimationFrame(animate);

    // câmera suave
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.02;

    // pivot
    pivot.rotation.y += (mouseX * 1.2 - pivot.rotation.y) * 0.06;
    pivot.rotation.x += (mouseY * 0.5 - pivot.rotation.x) * 0.06;

    pivot.position.y = Math.sin(Date.now() * 0.0012) * 0.25;

    // partículas limpas
    particles.rotation.y += 0.0006;

    const pos = particles.geometry.attributes.position.array;

    for (let i = 0; i < pos.length; i += 3) {

        pos[i + 1] += 0.01;

        pos[i] += Math.sin(Date.now() * 0.001 + i) * 0.0015;

        if (pos[i + 1] > 20) {
            pos[i + 1] = -20;
        }
    }

    particles.geometry.attributes.position.needsUpdate = true;

    if (mixer) mixer.update(0.016);

    renderer.render(scene, camera);
}

animate();