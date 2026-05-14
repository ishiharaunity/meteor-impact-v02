import * as THREE from 'three';

// =====================================================
// Model Cache
// =====================================================

let mineModel = null;
let mineModelLoaded = false;

let houseModel = null;
let houseModelLoaded = false;

// =====================================================
// Procedural Texture Helpers
// =====================================================

function createCanvasTexture(
    baseColor,
    lineColor,
    pattern = 'panel'
) {

    const size = 256;

    const canvas =
        document.createElement('canvas');

    canvas.width = size;
    canvas.height = size;

    const ctx =
        canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    if (pattern === 'panel') {

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;

        for (let x = 0; x < size; x += 64) {

            for (let y = 0; y < size; y += 64) {

                ctx.strokeRect(
                    x + 5,
                    y + 5,
                    54,
                    54
                );
            }
        }
    }

    if (pattern === 'metal') {

        for (let i = 0; i < 1800; i++) {

            const v =
                90 + Math.floor(Math.random() * 80);

            ctx.fillStyle =
                `rgba(${v}, ${v}, ${v}, 0.35)`;

            ctx.fillRect(
                Math.random() * size,
                Math.random() * size,
                2,
                2
            );
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3;

        for (let y = 0; y < size; y += 48) {

            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(size, y + 12);
            ctx.stroke();
        }
    }

    if (pattern === 'skin') {

        for (let i = 0; i < 2500; i++) {

            const r =
                50 + Math.floor(Math.random() * 45);

            const g =
                90 + Math.floor(Math.random() * 60);

            const b =
                45 + Math.floor(Math.random() * 35);

            ctx.fillStyle =
                `rgba(${r}, ${g}, ${b}, 0.32)`;

            ctx.fillRect(
                Math.random() * size,
                Math.random() * size,
                3,
                3
            );
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;

        for (let i = 0; i < 18; i++) {

            ctx.beginPath();

            ctx.moveTo(
                Math.random() * size,
                Math.random() * size
            );

            ctx.lineTo(
                Math.random() * size,
                Math.random() * size
            );

            ctx.stroke();
        }
    }

    if (pattern === 'rock') {

        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, size, size);

        for (let i = 0; i < 5000; i++) {

            const v =
                65 + Math.floor(Math.random() * 95);

            ctx.fillStyle =
                `rgba(${v}, ${v}, ${v}, 0.42)`;

            ctx.fillRect(
                Math.random() * size,
                Math.random() * size,
                2 + Math.random() * 2,
                2 + Math.random() * 2
            );
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;

        for (let i = 0; i < 26; i++) {

            const x =
                Math.random() * size;

            const y =
                Math.random() * size;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(
                x + Math.random() * 90 - 45,
                y + Math.random() * 90 - 45
            );
            ctx.stroke();
        }
    }

    const texture =
        new THREE.CanvasTexture(canvas);

    texture.wrapS =
        THREE.RepeatWrapping;

    texture.wrapT =
        THREE.RepeatWrapping;

    texture.colorSpace =
        THREE.SRGBColorSpace;

    return texture;
}

function createTexturedMaterial(
    baseColor,
    lineColor,
    pattern,
    options = {}
) {

    const texture =
        createCanvasTexture(
            baseColor,
            lineColor,
            pattern
        );

    texture.repeat.set(
        options.repeatX ?? 1,
        options.repeatY ?? 1
    );

    return new THREE.MeshStandardMaterial({
        color: options.color ?? 0xffffff,
        map: texture,
        roughness: options.roughness ?? 0.65,
        metalness: options.metalness ?? 0.1,
        emissive: options.emissive ?? 0x000000,
        emissiveIntensity: options.emissiveIntensity ?? 0
    });
}

// =====================================================
// Load Models
// =====================================================

export function loadMineModel() {

    mineModel =
        createProceduralMineModel();

    mineModelLoaded = true;
}

export function loadHouseModel() {

    houseModel =
        createFallbackHouseModel();

    houseModelLoaded = true;
}

// =====================================================
// Create Instances
// =====================================================

export function createMineModelInstance() {

    if (
        !mineModelLoaded ||
        !mineModel
    ) {

        return createProceduralMineModel();
    }

    return mineModel.clone(true);
}

export function createHouseModelInstance() {

    if (
        !houseModelLoaded ||
        !houseModel
    ) {

        return createFallbackHouseModel();
    }

    return houseModel.clone(true);
}

export function createTurretModelInstance() {

    return createProceduralTurretModel();
}

export function createZombieModelInstance() {

    return createProceduralZombieModel();
}

export function createRockModelInstance(size = 1) {

    return createProceduralRockModel(size);
}

// =====================================================
// House Model
// =====================================================

function createHouseBase() {

    const base =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                3.9,
                0.18,
                3.9
            ),
            new THREE.MeshStandardMaterial({
                color: 0x2f3f4f,
                roughness: 0.75,
                metalness: 0.1
            })
        );

    base.position.y = 0.09;

    return base;
}

function createFallbackHouseModel() {

    const group =
        new THREE.Group();

    group.add(
        createHouseBase()
    );

    const wallMaterial =
        createTexturedMaterial(
            '#7fbfe6',
            '#d8f7ff',
            'panel',
            {
                color: 0x88ccff,
                roughness: 0.55,
                metalness: 0.08
            }
        );

    const body =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                3.25,
                2.45,
                3.25
            ),
            wallMaterial
        );

    body.position.y = 1.42;

    group.add(body);

    const roof =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                2.65,
                1.15,
                4
            ),
            new THREE.MeshStandardMaterial({
                color: 0xb9f2ff,
                roughness: 0.42,
                metalness: 0.18
            })
        );

    roof.rotation.y =
        Math.PI / 4;

    roof.position.y = 3.18;

    group.add(roof);

    const windowMaterial =
        new THREE.MeshBasicMaterial({
            color: 0xffffaa
        });

    const windowLeft =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.58,
                0.55,
                0.06
            ),
            windowMaterial
        );

    windowLeft.position.set(
        -0.85,
        1.65,
        -1.67
    );

    group.add(windowLeft);

    const windowRight =
        windowLeft.clone();

    windowRight.position.x = 0.85;

    group.add(windowRight);

    const door =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.72,
                1.18,
                0.08
            ),
            new THREE.MeshStandardMaterial({
                color: 0x334455,
                roughness: 0.65,
                metalness: 0.15
            })
        );

    door.position.set(
        0,
        0.78,
        -1.74
    );

    group.add(door);

    return group;
}

// =====================================================
// Mine Model
// =====================================================

function createProceduralMineModel() {

    const group =
        new THREE.Group();

    const baseRock =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                3.8,
                1.1,
                7.6
            ),
            createTexturedMaterial(
                '#6f6258',
                '#3c332c',
                'rock',
                {
                    color: 0x6f6258,
                    roughness: 0.95,
                    metalness: 0.0,
                    repeatX: 1,
                    repeatY: 2
                }
            )
        );

    baseRock.position.y = 0.55;

    group.add(baseRock);

    const entrance =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                3.1,
                2.2,
                0.55
            ),
            new THREE.MeshStandardMaterial({
                color: 0x3b332c,
                roughness: 0.9,
                metalness: 0.0
            })
        );

    entrance.position.set(
        0,
        1.75,
        -3.2
    );

    group.add(entrance);

    const entranceHole =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                1.8,
                1.4,
                0.62
            ),
            new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 1.0,
                metalness: 0.0
            })
        );

    entranceHole.position.set(
        0,
        1.35,
        -3.25
    );

    group.add(entranceHole);

    const woodMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x6b3f1d,
            roughness: 0.8,
            metalness: 0.0
        });

    const leftBeam =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.25,
                2.3,
                0.25
            ),
            woodMaterial
        );

    leftBeam.position.set(
        -1.3,
        1.6,
        -3.0
    );

    group.add(leftBeam);

    const rightBeam =
        leftBeam.clone();

    rightBeam.position.x = 1.3;

    group.add(rightBeam);

    const topBeam =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                2.9,
                0.25,
                0.25
            ),
            woodMaterial
        );

    topBeam.position.set(
        0,
        2.7,
        -3.0
    );

    group.add(topBeam);

    const cartGroup =
        createMineCartModel();

    cartGroup.position.set(
        -0.9,
        1.05,
        0.9
    );

    cartGroup.rotation.y =
        Math.PI * 0.08;

    group.add(cartGroup);

    const pickaxeGroup =
        createPickaxeModel();

    pickaxeGroup.position.set(
        1.2,
        2.1,
        -1.15
    );

    pickaxeGroup.rotation.set(
        Math.PI * 0.2,
        0,
        -Math.PI * 0.32
    );

    group.add(pickaxeGroup);

    const oreMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x555555,
            roughness: 0.9,
            metalness: 0.18
        });

    for (
        let i = 0;
        i < 9;
        i++
    ) {

        const ore =
            new THREE.Mesh(
                new THREE.DodecahedronGeometry(
                    0.36 + Math.random() * 0.22,
                    0
                ),
                oreMaterial
            );

        ore.position.set(
            -1.45 + Math.random() * 2.9,
            1.2,
            -2.3 + Math.random() * 5.0
        );

        ore.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        group.add(ore);
    }

    const railMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.45,
            metalness: 0.65
        });

    const railLeft =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.12,
                0.12,
                5.6
            ),
            railMaterial
        );

    railLeft.position.set(
        -0.55,
        1.18,
        0.4
    );

    group.add(railLeft);

    const railRight =
        railLeft.clone();

    railRight.position.x = 0.55;

    group.add(railRight);

    for (
        let i = 0;
        i < 5;
        i++
    ) {

        const sleeper =
            new THREE.Mesh(
                new THREE.BoxGeometry(
                    1.5,
                    0.12,
                    0.18
                ),
                woodMaterial
            );

        sleeper.position.set(
            0,
            1.14,
            -2.0 + i * 1.1
        );

        group.add(sleeper);
    }

    return group;
}

function createMineCartModel() {

    const group =
        new THREE.Group();

    const cartMaterial =
        createTexturedMaterial(
            '#303030',
            '#777777',
            'metal',
            {
                color: 0x333333,
                roughness: 0.55,
                metalness: 0.45
            }
        );

    const edgeMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.45,
            metalness: 0.65
        });

    const body =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                2.0,
                0.85,
                1.35
            ),
            cartMaterial
        );

    body.position.y = 0.65;

    group.add(body);

    const rim =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                2.25,
                0.18,
                1.55
            ),
            edgeMaterial
        );

    rim.position.y = 1.15;

    group.add(rim);

    const wheelMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x080808,
            roughness: 0.5,
            metalness: 0.35
        });

    for (
        let i = 0;
        i < 4;
        i++
    ) {

        const wheel =
            new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.22,
                    0.22,
                    0.18,
                    18
                ),
                wheelMaterial
            );

        wheel.rotation.z =
            Math.PI / 2;

        wheel.position.set(
            i < 2 ? -0.75 : 0.75,
            0.2,
            i % 2 === 0 ? -0.48 : 0.48
        );

        group.add(wheel);
    }

    return group;
}

function createPickaxeModel() {

    const group =
        new THREE.Group();

    const handleMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x6b3f1d,
            roughness: 0.75,
            metalness: 0.0
        });

    const metalMaterial =
        new THREE.MeshStandardMaterial({
            color: 0xd0d0d0,
            roughness: 0.35,
            metalness: 0.8
        });

    const handle =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.08,
                0.08,
                2.3,
                12
            ),
            handleMaterial
        );

    group.add(handle);

    const head =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                1.35,
                0.16,
                0.18
            ),
            metalMaterial
        );

    head.position.y = 1.08;

    group.add(head);

    const leftTip =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                0.16,
                0.45,
                12
            ),
            metalMaterial
        );

    leftTip.rotation.z =
        Math.PI / 2;

    leftTip.position.set(
        -0.85,
        1.08,
        0
    );

    group.add(leftTip);

    const rightTip =
        leftTip.clone();

    rightTip.rotation.z =
        -Math.PI / 2;

    rightTip.position.x =
        0.85;

    group.add(rightTip);

    return group;
}

// =====================================================
// Turret Model
// =====================================================

function createProceduralTurretModel() {

    const group =
        new THREE.Group();

    const baseMaterial =
        createTexturedMaterial(
            '#44303a',
            '#b86688',
            'metal',
            {
                color: 0xff6688,
                roughness: 0.45,
                metalness: 0.45,
                emissive: 0x331122,
                emissiveIntensity: 0.25
            }
        );

    const darkMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.45,
            metalness: 0.65
        });

    const glowMaterial =
        new THREE.MeshBasicMaterial({
            color: 0xffccdd
        });

    const base =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                1.55,
                1.8,
                0.75,
                24
            ),
            baseMaterial
        );

    base.position.y = 0.38;

    group.add(base);

    const column =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.65,
                0.85,
                1.4,
                20
            ),
            darkMaterial
        );

    column.position.y = 1.45;

    group.add(column);

    const head =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                2.1,
                1.05,
                1.35
            ),
            baseMaterial
        );

    head.position.y = 2.45;

    group.add(head);

    const barrel =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.18,
                0.22,
                2.4,
                16
            ),
            darkMaterial
        );

    // 砲身はローカル -Z 方向を前として配置
    barrel.rotation.x =
        Math.PI / 2;

    barrel.position.set(
        0,
        2.48,
        -1.65
    );

    group.add(barrel);

    const muzzle =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.28,
                0.28,
                0.28,
                16
            ),
            glowMaterial
        );

    muzzle.rotation.x =
        Math.PI / 2;

    muzzle.position.set(
        0,
        2.48,
        -2.85
    );

    group.add(muzzle);

    const sensor =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.22,
                16,
                16
            ),
            glowMaterial
        );

    sensor.position.set(
        0.72,
        2.78,
        -0.72
    );

    group.add(sensor);

    return group;
}

// =====================================================
// Zombie Model
// =====================================================

function createProceduralZombieModel() {

    const group =
        new THREE.Group();

    const skinMaterial =
        createTexturedMaterial(
            '#315f35',
            '#19351f',
            'skin',
            {
                color: 0x55aa55,
                roughness: 0.85,
                metalness: 0.0
            }
        );

    const darkMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x253322,
            roughness: 0.9,
            metalness: 0.0
        });

    const eyeMaterial =
        new THREE.MeshBasicMaterial({
            color: 0xff3333
        });

    const body =
        new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.58,
                1.75,
                8,
                14
            ),
            skinMaterial
        );

    body.position.y = 1.55;
    body.rotation.x = -0.12;

    group.add(body);

    const head =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.47,
                18,
                18
            ),
            skinMaterial
        );

    head.position.set(
        0,
        2.85,
        -0.12
    );

    group.add(head);

    const eye =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.5,
                0.08,
                0.05
            ),
            eyeMaterial
        );

    eye.position.set(
        0,
        2.93,
        -0.53
    );

    group.add(eye);

    const tornCloth =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.9,
                0.45,
                0.08
            ),
            darkMaterial
        );

    tornCloth.position.set(
        0,
        1.9,
        -0.56
    );

    group.add(tornCloth);

    const leftArm =
        new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.16,
                1.05,
                6,
                10
            ),
            skinMaterial
        );

    leftArm.position.set(
        -0.72,
        1.78,
        -0.1
    );

    leftArm.rotation.z = 0.45;
    leftArm.rotation.x = -0.35;

    group.add(leftArm);

    const rightArm =
        leftArm.clone();

    rightArm.position.x = 0.72;
    rightArm.rotation.z = -0.45;

    group.add(rightArm);

    const leftLeg =
        new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.18,
                0.9,
                6,
                10
            ),
            skinMaterial
        );

    leftLeg.position.set(
        -0.25,
        0.55,
        0
    );

    leftLeg.rotation.x = 0.12;

    group.add(leftLeg);

    const rightLeg =
        leftLeg.clone();

    rightLeg.position.x = 0.25;
    rightLeg.rotation.x = -0.08;

    group.add(rightLeg);

    group.scale.set(
        1.08,
        1.08,
        1.08
    );

    return group;
}

// =====================================================
// Rock Model
// 添付rock4.fbxを参考にした自作岩モデル
// sizeはマス数。1,2,3などに応じて自動スケール。
// =====================================================

function createProceduralRockModel(size = 1) {

    const group =
        new THREE.Group();

    const worldSize =
        size * 4;

    const rockMaterial =
        createTexturedMaterial(
            '#6f6f6f',
            '#3c3c3c',
            'rock',
            {
                color: 0x777777,
                roughness: 0.95,
                metalness: 0.0,
                repeatX: size,
                repeatY: size
            }
        );

    const main =
        new THREE.Mesh(
            new THREE.DodecahedronGeometry(
                worldSize * 0.46,
                1
            ),
            rockMaterial
        );

    main.scale.set(
        1.05,
        0.72 + Math.random() * 0.24,
        0.92
    );

    main.position.y =
        worldSize * 0.32;

    main.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
    );

    group.add(main);

    const subCount =
        Math.max(
            2,
            size * 2
        );

    for (
        let i = 0;
        i < subCount;
        i++
    ) {

        const sub =
            new THREE.Mesh(
                new THREE.DodecahedronGeometry(
                    worldSize *
                    (0.16 + Math.random() * 0.11),
                    0
                ),
                rockMaterial
            );

        sub.position.set(
            (Math.random() - 0.5) * worldSize * 0.65,
            worldSize * (0.12 + Math.random() * 0.22),
            (Math.random() - 0.5) * worldSize * 0.65
        );

        sub.scale.set(
            1.0 + Math.random() * 0.5,
            0.65 + Math.random() * 0.5,
            0.9 + Math.random() * 0.5
        );

        sub.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        group.add(sub);
    }

    return group;
}