import * as THREE from 'three';

export function createSceneSetup() {
    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x87ceeb);

    scene.fog = new THREE.Fog(
        0xaac4d6,
        80,
        220
    );

    const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(30, 30, 30);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    document.body.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        1.0
    );

    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(
        0xffffff,
        1.2
    );

    directionalLight.position.set(
        50,
        100,
        50
    );

    scene.add(directionalLight);

    return {
        scene,
        camera,
        renderer,
        ambientLight,
        directionalLight
    };
}