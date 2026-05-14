import * as THREE from 'three';

// =====================================================
// Colors
// =====================================================

export function getBuildingColor(type) {

    if (type === 'road') return 0x333333;

    if (type === 'house') return 0x88ccff;

    if (type === 'turret') return 0xff6688;

    if (type === 'mine') return 0xaa8866;

    if (type === 'generator') return 0xffcc66;

    if (type === 'lab') return 0x66ffcc;

    if (type === 'capital') return 0xddddff;

    if (type === 'zombie') return 0x55aa55;

    return 0xffffff;
}

// =====================================================
// Building Materials
// 通常オブジェクトは透明化しない
// =====================================================

export function createBuildingMaterial(
    type,
    options = {}
) {

    const transparent =
        options.transparent === true;

    const opacity =
        transparent
            ? options.opacity ?? 0.45
            : 1.0;

    if (type === 'road') {

        return new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.85,
            metalness: 0.0,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'house') {

        return new THREE.MeshStandardMaterial({
            color: 0x88ccff,
            roughness: 0.55,
            metalness: 0.08,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'turret') {

        return new THREE.MeshStandardMaterial({
            color: 0xff6688,
            roughness: 0.45,
            metalness: 0.45,
            emissive: 0x331122,
            emissiveIntensity: 0.25,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'mine') {

        return new THREE.MeshStandardMaterial({
            color: 0xaa8866,
            roughness: 0.9,
            metalness: 0.05,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'generator') {

        return new THREE.MeshStandardMaterial({
            color: 0xffcc66,
            roughness: 0.4,
            metalness: 0.35,
            emissive: 0x332000,
            emissiveIntensity: 0.35,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'lab') {

        return new THREE.MeshStandardMaterial({
            color: 0x66ffcc,
            roughness: 0.35,
            metalness: 0.25,
            emissive: 0x113322,
            emissiveIntensity: 0.45,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'capital') {

        return new THREE.MeshStandardMaterial({
            color: 0xbfd7ff,
            roughness: 0.35,
            metalness: 0.45,
            emissive: 0x111833,
            emissiveIntensity: 0.35,
            transparent: transparent,
            opacity: opacity
        });
    }

    if (type === 'zombie') {

        return new THREE.MeshStandardMaterial({
            color: 0x55aa55,
            roughness: 0.8,
            metalness: 0.0,
            transparent: transparent,
            opacity: opacity
        });
    }

    return new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.5,
        metalness: 0.0,
        transparent: transparent,
        opacity: opacity
    });
}

// =====================================================
// Preview Material
// プレビューだけ透明にする
// =====================================================

export function createPreviewMaterial(type) {

    return new THREE.MeshBasicMaterial({
        color: getBuildingColor(type),
        transparent: true,
        opacity: 0.45,
        depthWrite: false
    });
}

// =====================================================
// World Materials
// =====================================================

export function createGroundMaterial() {

    return new THREE.MeshStandardMaterial({
        color: 0xddeeff,
        roughness: 0.9,
        metalness: 0.0,
        side: THREE.DoubleSide
    });
}

export function createRockMaterial() {

    return new THREE.MeshStandardMaterial({
        color: 0x777777,
        roughness: 0.95,
        metalness: 0.0
    });
}