
/* =========================================
   1. IMPORT THREE.JS
========================================= */

import * as THREE from
    'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

import { OrbitControls } from
    'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';


/* =========================================
   2. ELEMENT HTML
========================================= */

const startScreen = document.getElementById('startScreen');
const startButton = document.getElementById('startButton');
const startStatus = document.getElementById('startStatus');

const opening = document.getElementById('opening');
const openButton = document.getElementById('openButton');

const garden = document.getElementById('garden');
const gardenCanvas = document.getElementById('gardenCanvas');

const loveCard = document.getElementById('loveCard');
const flash = document.getElementById('flash');

const musicStatus = document.getElementById('musicStatus');
const musicToggle = document.getElementById('musicToggle');


/* =========================================
   3. KONFIGURASI
========================================= */

let scene;
let camera;
let renderer;
let controls;

let animationStarted = false;
let gardenOpened = false;

const clock = new THREE.Clock();

const flowers = [];
const butterflies = [];
const fireflies = [];

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let youtubePlayer = null;
let youtubeReady = false;
let musicPlaying = false;
let musicRequested = false;
const ANNIVERSARY_SONG_START = 55;
const ANNIVERSARY_VIDEO_ID = 's1QCL9AGbO0';

const flowerColors = [
    0xff8fbd,
    0xffd0e3,
    0xc9a5ff,
    0xffc45e,
    0xffffff,
    0xf58fa5,
    0xa9c9ff
];


/* =========================================
   4. YOUTUBE MUSIC
   Musik diminta saat tombol pembuka diklik.
   Jika API belum siap, pemutaran dicoba lagi
   saat player siap dan saat amplop diklik.
========================================= */

function playAnniversarySong() {
    musicRequested = true;

    if (!youtubeReady || !youtubePlayer) {
        musicStatus.textContent = 'Preparing our song ♥';
        return;
    }

    try {
        // Hanya mulai dari detik 55 saat lagu belum berjalan.
        if (!musicPlaying) {
            youtubePlayer.seekTo(ANNIVERSARY_SONG_START, true);
            youtubePlayer.playVideo();
            musicStatus.textContent = 'Starting our song ♥';
        }
    } catch (error) {
        console.warn('YouTube playback could not start:', error);
        musicStatus.textContent = 'Tap play to start our song ♥';
    }
}

function createYouTubePlayer() {
    if (!window.YT || !window.YT.Player || youtubePlayer) return;

    youtubePlayer = new YT.Player('youtubePlayer', {
        height: '1',
        width: '1',
        videoId: ANNIVERSARY_VIDEO_ID,

        playerVars: {
            autoplay: 0,
            controls: 0,
            start: ANNIVERSARY_SONG_START,
            playsinline: 1,
            rel: 0
        },

        events: {
            onReady: function () {
                youtubeReady = true;
                musicStatus.textContent = 'Song is ready ♥';

                // Jika tombol pembuka/amplop sudah diklik,
                // coba mulai lagu setelah player selesai dimuat.
                if (musicRequested) {
                    playAnniversarySong();
                }
            },

            onStateChange: function (event) {
                if (event.data === YT.PlayerState.PLAYING) {
                    musicPlaying = true;
                    musicToggle.textContent = 'Ⅱ';
                    musicStatus.textContent = 'Now playing ♥';
                }

                if (event.data === YT.PlayerState.PAUSED) {
                    musicPlaying = false;
                    musicToggle.textContent = '▶';
                    musicStatus.textContent = 'Music paused';
                }

                if (event.data === YT.PlayerState.ENDED) {
                    musicPlaying = false;
                    musicToggle.textContent = '▶';
                    musicStatus.textContent = 'Song completed ♥';
                }
            },

            onError: function (event) {
                console.error('YouTube player error:', event.data);
                musicStatus.textContent = 'Music unavailable';
            }
        }
    });
}

// YouTube memanggil callback ini setelah IFrame API siap.
window.onYouTubeIframeAPIReady = createYouTubePlayer;

// Antisipasi jika API selesai dimuat sebelum callback dipasang.
if (window.YT && window.YT.Player) {
    createYouTubePlayer();
}


/* =========================================
   5. START SCREEN
========================================= */

startButton.addEventListener('click', function () {
    // Klik ini merupakan interaksi pengguna yang dapat
    // mengizinkan browser memulai audio.
    playAnniversarySong();
    startScreen.classList.add('hide');
});


/* =========================================
   6. MUSIC PLAY / PAUSE
========================================= */

musicToggle.addEventListener('click', function () {
    if (!youtubeReady || !youtubePlayer) {
        musicRequested = true;
        musicStatus.textContent = 'Song is still loading ♥';
        return;
    }

    if (musicPlaying) {
        youtubePlayer.pauseVideo();
    } else {
        musicRequested = true;
        youtubePlayer.playVideo();
    }
});


/* =========================================
   7. BUKA AMPLOP
========================================= */

openButton.addEventListener('click', function () {
    if (openButton.classList.contains('opened')) return;

    // Cadangan pemicu audio pada klik amplop.
    // Tidak mengubah tampilan atau animasi amplop.
    if (!musicPlaying) {
        playAnniversarySong();
    }

    openButton.classList.add('opened');

    setTimeout(() => {
        flash.classList.add('active');

        setTimeout(() => {
            opening.classList.add('leaving');
            garden.classList.remove('hidden');

            if (!animationStarted) {
                initGarden();
            }

            setTimeout(() => {
                flash.classList.remove('active');
                loveCard.classList.add('visible');
            }, 500);

        }, 500);

    }, 1100);
});


/* =========================================
   8. MEMBUAT TAMAN 3D
========================================= */

function initGarden() {

    if (animationStarted) return;

    animationStarted = true;
    gardenOpened = true;

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0x101b38);

    scene.fog = new THREE.FogExp2(0x101b38, 0.025);


    /* CAMERA */

    camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        150
    );

    camera.position.set(0, 7, 17);


    /* RENDERER */

    renderer = new THREE.WebGLRenderer({

        canvas: gardenCanvas,
        antialias: true,
        alpha: false

    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;


    /* CAMERA CONTROLS */

    controls = new OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.dampingFactor = 0.045;

    controls.enablePan = false;

    controls.minDistance = 8;
    controls.maxDistance = 27;

    controls.maxPolarAngle = Math.PI / 2.05;

    controls.target.set(0, 2, 0);


    /* LIGHTING */

    const ambientLight = new THREE.AmbientLight(
        0xb9c5ff,
        1.4
    );

    scene.add(ambientLight);


    const moonLight = new THREE.DirectionalLight(
        0xc5d5ff,
        2.2
    );

    moonLight.position.set(-7, 12, 5);

    moonLight.castShadow = true;

    scene.add(moonLight);


    const pinkLight = new THREE.PointLight(
        0xff91ca,
        18,
        30
    );

    pinkLight.position.set(0, 5, -3);

    scene.add(pinkLight);


    /* BUILD SCENE */

    createGround();
    createMoon();
    createStars();
    createHills();
    createFlowers();
    createButterflies();
    createFireflies();


    /* START ANIMATION */

    animate();

}


/* =========================================
   9. TANAH TAMAN
========================================= */

function createGround() {

    const groundGeometry = new THREE.PlaneGeometry(
        100,
        100
    );

    const groundMaterial = new THREE.MeshStandardMaterial({

        color: 0x173b36,
        roughness: 0.95

    });

    const ground = new THREE.Mesh(
        groundGeometry,
        groundMaterial
    );

    ground.rotation.x = -Math.PI / 2;

    ground.position.y = -0.15;

    ground.receiveShadow = true;

    scene.add(ground);


    /* LINGKARAN CAHAYA */

    const glowGeometry = new THREE.CircleGeometry(
        12,
        64
    );

    const glowMaterial = new THREE.MeshBasicMaterial({

        color: 0x365e65,
        transparent: true,
        opacity: 0.18,
        depthWrite: false

    });

    const glow = new THREE.Mesh(
        glowGeometry,
        glowMaterial
    );

    glow.rotation.x = -Math.PI / 2;
    glow.position.y = -0.12;

    scene.add(glow);

}


/* =========================================
   10. BULAN
========================================= */

function createMoon() {

    const moonGeometry = new THREE.SphereGeometry(
        1.6,
        48,
        48
    );

    const moonMaterial = new THREE.MeshBasicMaterial({

        color: 0xffedc5

    });

    const moon = new THREE.Mesh(
        moonGeometry,
        moonMaterial
    );

    moon.position.set(-7, 10, -17);

    scene.add(moon);


    /* HALO BULAN */

    const haloGeometry = new THREE.SphereGeometry(
        2.3,
        32,
        32
    );

    const haloMaterial = new THREE.MeshBasicMaterial({

        color: 0xffd9a1,
        transparent: true,
        opacity: 0.09,
        side: THREE.BackSide

    });

    const halo = new THREE.Mesh(
        haloGeometry,
        haloMaterial
    );

    halo.position.copy(moon.position);

    scene.add(halo);

}


/* =========================================
   11. BINTANG
========================================= */

function createStars() {

    const starCount = 700;

    const positions = [];

    for (let i = 0; i < starCount; i++) {

        const x = (Math.random() - 0.5) * 100;
        const y = Math.random() * 35 + 5;
        const z = -Math.random() * 50 - 5;

        positions.push(x, y, z);

    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({

        color: 0xfff0d5,
        size: 0.13,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true

    });

    const stars = new THREE.Points(
        geometry,
        material
    );

    scene.add(stars);

}


/* =========================================
   12. BUKIT DI BELAKANG TAMAN
========================================= */

function createHills() {

    for (let i = 0; i < 7; i++) {

        const geometry = new THREE.SphereGeometry(
            1,
            32,
            32
        );

        const material = new THREE.MeshStandardMaterial({

            color: i % 2 === 0 ? 0x243e53 : 0x30465a,
            roughness: 1

        });

        const hill = new THREE.Mesh(
            geometry,
            material
        );

        hill.scale.set(
            5 + Math.random() * 4,
            2 + Math.random() * 2,
            2
        );

        hill.position.set(
            (i - 3) * 7,
            0.5,
            -17 - Math.random() * 4
        );

        scene.add(hill);

    }

}


/* =========================================
   13. MEMBUAT SATU BUNGA
========================================= */

function createFlower(x, z, color, scale = 1) {

    const flower = new THREE.Group();

    flower.position.set(x, 0, z);

    flower.scale.setScalar(scale);


    /* BATANG */

    const stemGeometry = new THREE.CylinderGeometry(
        0.045,
        0.065,
        1.5,
        8
    );

    const stemMaterial = new THREE.MeshStandardMaterial({

        color: 0x38834f,
        roughness: 0.85

    });

    const stem = new THREE.Mesh(
        stemGeometry,
        stemMaterial
    );

    stem.position.y = 0.75;

    flower.add(stem);


    /* DAUN */

    for (let i = 0; i < 2; i++) {

        const leafGeometry = new THREE.SphereGeometry(
            0.25,
            12,
            12
        );

        const leafMaterial = new THREE.MeshStandardMaterial({

            color: 0x4d9a55

        });

        const leaf = new THREE.Mesh(
            leafGeometry,
            leafMaterial
        );

        leaf.scale.set(1.7, 0.45, 0.65);

        leaf.position.set(
            i === 0 ? -0.2 : 0.2,
            0.55 + i * 0.25,
            0
        );

        leaf.rotation.z = i === 0 ? 0.45 : -0.45;

        flower.add(leaf);

    }


    /* KEPALA BUNGA */

    const head = new THREE.Group();

    head.position.y = 1.55;

    flower.add(head);


    /* KELopak */

    const petalMaterial = new THREE.MeshStandardMaterial({

        color: color,
        roughness: 0.55,
        metalness: 0.02

    });

    const petalGeometry = new THREE.SphereGeometry(
        0.27,
        16,
        12
    );

    for (let i = 0; i < 8; i++) {

        const angle = (i / 8) * Math.PI * 2;

        const petal = new THREE.Mesh(
            petalGeometry,
            petalMaterial
        );

        petal.position.set(
            Math.cos(angle) * 0.34,
            Math.sin(angle) * 0.34,
            0
        );

        petal.scale.set(1, 0.8, 0.55);

        petal.rotation.z = angle;

        head.add(petal);

    }


    /* TENGAH BUNGA */

    const centerGeometry = new THREE.SphereGeometry(
        0.19,
        20,
        20
    );

    const centerMaterial = new THREE.MeshStandardMaterial({

        color: 0xffdf77,
        roughness: 0.5,
        emissive: 0x51300b,
        emissiveIntensity: 0.3

    });

    const center = new THREE.Mesh(
        centerGeometry,
        centerMaterial
    );

    center.position.z = 0.12;

    head.add(center);


    flower.userData = {

        originalX: x,
        originalZ: z,
        sway: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.8,
        amplitude: 0.04 + Math.random() * 0.045,
        head: head,
        clicked: false

    };


    flower.traverse((object) => {

        if (object.isMesh) {

            object.castShadow = true;
            object.receiveShadow = true;

        }

    });


    scene.add(flower);

    flowers.push(flower);

}


/* =========================================
   14. MEMBUAT TAMAN PENUH BUNGA
========================================= */

function createFlowers() {

    for (let i = 0; i < 115; i++) {

        const x = (Math.random() - 0.5) * 27;
        const z = Math.random() * 15 - 1;

        const color = flowerColors[
            Math.floor(Math.random() * flowerColors.length)
        ];

        const scale = 0.55 + Math.random() * 0.65;

        createFlower(x, z, color, scale);

    }


    /* BUNGA LEBIH BESAR DI DEPAN */

    for (let i = 0; i < 18; i++) {

        const x = (Math.random() - 0.5) * 24;
        const z = 7 + Math.random() * 5;

        const color = flowerColors[
            Math.floor(Math.random() * flowerColors.length)
        ];

        createFlower(x, z, color, 0.9 + Math.random() * 0.5);

    }

}


/* =========================================
   15. KUPU-KUPU
========================================= */

function createButterfly(x, y, z) {

    const butterfly = new THREE.Group();

    butterfly.position.set(x, y, z);


    const wingMaterial = new THREE.MeshStandardMaterial({

        color: 0xff9dce,
        emissive: 0x7b2857,
        emissiveIntensity: 0.3,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95

    });


    /* SAYAP */

    const wingGeometry = new THREE.SphereGeometry(
        0.22,
        16,
        12
    );


    const leftWing = new THREE.Mesh(
        wingGeometry,
        wingMaterial
    );

    leftWing.scale.set(1.5, 1, 0.18);
    leftWing.position.x = -0.22;

    butterfly.add(leftWing);


    const rightWing = new THREE.Mesh(
        wingGeometry,
        wingMaterial.clone()
    );

    rightWing.scale.set(1.5, 1, 0.18);
    rightWing.position.x = 0.22;

    butterfly.add(rightWing);


    /* BADAN */

    const body = new THREE.Mesh(

        new THREE.CapsuleGeometry(0.035, 0.25, 4, 8),

        new THREE.MeshStandardMaterial({
            color: 0x33253d
        })

    );

    body.rotation.z = Math.PI / 2;

    butterfly.add(body);


    butterfly.userData = {

        leftWing: leftWing,
        rightWing: rightWing,

        origin: new THREE.Vector3(x, y, z),

        phase: Math.random() * Math.PI * 2,

        speed: 0.6 + Math.random() * 0.6,

        clicked: false

    };


    scene.add(butterfly);

    butterflies.push(butterfly);

}


function createButterflies() {

    for (let i = 0; i < 9; i++) {

        createButterfly(

            (Math.random() - 0.5) * 15,

            2 + Math.random() * 5,

            (Math.random() - 0.5) * 12

        );

    }

}


/* =========================================
   16. KUNANG-KUNANG
========================================= */

function createFireflies() {

    for (let i = 0; i < 65; i++) {

        const material = new THREE.MeshBasicMaterial({

            color: i % 2 === 0 ? 0xffe8a1 : 0xffb9e4

        });

        const geometry = new THREE.SphereGeometry(
            0.045,
            8,
            8
        );

        const firefly = new THREE.Mesh(
            geometry,
            material
        );

        firefly.position.set(

            (Math.random() - 0.5) * 27,

            0.5 + Math.random() * 5,

            (Math.random() - 0.5) * 18

        );

        firefly.userData = {

            origin: firefly.position.clone(),

            phase: Math.random() * Math.PI * 2,

            speed: 0.5 + Math.random()

        };

        scene.add(firefly);

        fireflies.push(firefly);

    }

}


/* =========================================
   17. ANIMASI UTAMA
   BAGIAN PENTING:
   requestAnimationFrame()
========================================= */

function animate() {

    requestAnimationFrame(animate);

    if (!renderer || !scene || !camera) return;

    const elapsed = clock.getElapsedTime();


    /* ANIMASI BUNGA */

    flowers.forEach((flower) => {

        const data = flower.userData;

        const wave = elapsed * data.speed + data.sway;

        flower.rotation.z =
            Math.sin(wave) * data.amplitude;

        flower.rotation.x =
            Math.cos(wave * 0.7) * 0.025;

        flower.position.y =
            Math.sin(wave * 0.8) * 0.025;

        data.head.rotation.y =
            Math.sin(wave * 0.6) * 0.12;

    });


    /* ANIMASI KUPU-KUPU */

    butterflies.forEach((butterfly) => {

        const data = butterfly.userData;

        const t = elapsed * data.speed + data.phase;

        const wingAngle = Math.sin(t * 12) * 0.8;

        data.leftWing.rotation.y = wingAngle;
        data.rightWing.rotation.y = -wingAngle;

        butterfly.position.x =
            data.origin.x + Math.sin(t * 0.7) * 1.2;

        butterfly.position.y =
            data.origin.y + Math.sin(t * 1.5) * 0.45;

        butterfly.position.z =
            data.origin.z + Math.cos(t * 0.6) * 0.7;

        butterfly.rotation.y =
            Math.sin(t * 0.7) * 0.5;

    });


    /* ANIMASI KUNANG-KUNANG */

    fireflies.forEach((firefly) => {

        const data = firefly.userData;

        const t = elapsed * data.speed + data.phase;

        firefly.position.x =
            data.origin.x + Math.sin(t) * 0.5;

        firefly.position.y =
            data.origin.y + Math.sin(t * 1.7) * 0.6;

        firefly.position.z =
            data.origin.z + Math.cos(t) * 0.4;

        firefly.material.opacity =
            0.4 + (Math.sin(t * 2) + 1) * 0.3;

        firefly.material.transparent = true;

    });


    /* UPDATE CAMERA */

    controls.update();

    /* RENDER SETIAP FRAME */

    renderer.render(scene, camera);

}


/* =========================================
   18. INTERAKSI KLIK OBJEK
========================================= */

gardenCanvas.addEventListener('click', function (event) {

    if (!gardenOpened || !scene || !camera) return;

    const rect = gardenCanvas.getBoundingClientRect();

    pointer.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;


    raycaster.setFromCamera(pointer, camera);


    const clickableObjects = [
        ...flowers,
        ...butterflies
    ];

    const hits = raycaster.intersectObjects(
        clickableObjects,
        true
    );


    if (hits.length > 0) {

        let selected = hits[0].object;

        while (
            selected.parent &&
            !selected.userData.originalX &&
            !selected.userData.origin
        ) {

            selected = selected.parent;

        }

        if (selected.userData.originalX !== undefined) {

            selected.scale.multiplyScalar(1.12);

            setTimeout(() => {

                selected.scale.multiplyScalar(1 / 1.12);

            }, 350);

            showSurprise('A little flower for you ♥');

        } else if (selected.userData.origin) {

            showSurprise('You make my heart flutter ♥');

        }

    }

});


/* =========================================
   19. PESAN KEJUTAN
========================================= */

function showSurprise(message) {

    const oldMessage = document.getElementById('surpriseMessage');

    if (oldMessage) {
        oldMessage.remove();
    }

    const messageElement = document.createElement('div');

    messageElement.id = 'surpriseMessage';
    messageElement.textContent = message;

    messageElement.style.position = 'fixed';
    messageElement.style.left = '50%';
    messageElement.style.top = '50%';
    messageElement.style.transform = 'translate(-50%, -50%)';
    messageElement.style.zIndex = '200';
    messageElement.style.padding = '18px 28px';
    messageElement.style.borderRadius = '30px';
    messageElement.style.background = 'rgba(24, 20, 52, 0.9)';
    messageElement.style.border = '1px solid rgba(255, 190, 225, 0.5)';
    messageElement.style.color = '#ffe3f1';
    messageElement.style.fontFamily = 'Poppins, sans-serif';
    messageElement.style.fontSize = '13px';
    messageElement.style.textAlign = 'center';
    messageElement.style.pointerEvents = 'none';

    document.body.appendChild(messageElement);

    setTimeout(() => {

        messageElement.remove();

    }, 1800);

}


/* =========================================
   20. RESPONSIVE RESIZE
========================================= */

window.addEventListener('resize', function () {

    if (!renderer || !camera) return;

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});


/* =========================================
   21. SELESAI
========================================= */

console.log(
    'Our Enchanted 3D Flower Garden is ready! ♥'
);
