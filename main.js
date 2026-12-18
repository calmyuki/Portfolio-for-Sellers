import './style.css';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ============================================
// Texture Preloading — load ALL textures first to prevent black sword flash
// ============================================
function loadTextureAsync(loader, url) {
    return new Promise((resolve, reject) => {
        loader.load(url, resolve, undefined, reject);
    });
}

// ============================================
// DOM References
// ============================================
const bgCanvasContainer = document.getElementById('bg-canvas-container');
const navbar = document.querySelector('.liquid-navbar');



// Three.js — Scene Setup
// ============================================
const scene = new THREE.Scene();
scene.background = null; // Transparent to show CSS animated background

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 15);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25)); // Lowered for massive performance boost
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
bgCanvasContainer.appendChild(renderer.domElement);

// Keep renderer from burning GPU while nothing is visible
renderer.setAnimationLoop(null);

const clock = new THREE.Clock();

// ============================================
// Realistic Studio Environment Map (For Katana Reflections)
// ============================================
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x050505); // Dark studio

// Add a bright, long overhead softbox to create a realistic metallic glint on the blade
const overheadLight = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
);
overheadLight.position.set(0, 10, 0);
overheadLight.rotation.x = Math.PI / 2;
envScene.add(overheadLight);

// Add a subtle white side light for that magical premium feel
const sideLight = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
);
sideLight.position.set(-10, 0, 5);
sideLight.lookAt(0,0,0);
envScene.add(sideLight);

// Add a bright, continuous ring of light to guarantee edge glints at all angles!
const edgeGlintRing = new THREE.Mesh(
    new THREE.TorusGeometry(15, 0.2, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
);
edgeGlintRing.rotation.x = Math.PI / 2; // Horizontal ring
envScene.add(edgeGlintRing);

const katanaEnvMap = pmremGenerator.fromScene(envScene).texture;

// ============================================
// Lighting (Simple and Safe)
// ============================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.1); // Keep it dark
scene.add(ambientLight);

// A subtle rim light
const rimLight = new THREE.DirectionalLight(0xffffff, 0.5);
rimLight.position.set(-5, 5, -5);
scene.add(rimLight);

// Main light for the katana (starts at 0 intensity so the scene is pure dark initially)
const mainLight = new THREE.DirectionalLight(0xffffff, 0);
mainLight.position.set(5, 5, 10);
scene.add(mainLight);

// A super bright rim light from perfectly behind the sword (starts at 0)
const borderGlintLight = new THREE.DirectionalLight(0xffffff, 0);
borderGlintLight.position.set(0, 0, -10);
scene.add(borderGlintLight);


// ============================================
// Load Katana (Skipping Logo Screen)
// ============================================
let katanaPivot = null;
let currentPhase = 'loading';

const fbxLoader = new FBXLoader();
const textureLoader = new THREE.TextureLoader();

// Hide UI elements initially
gsap.set(navbar, { y: -250, xPercent: -50, left: "50%", width: "64px", opacity: 0, pointerEvents: 'none' });
gsap.set('.nav-inner', { opacity: 0, scale: 0.8 });
gsap.set('.nav-border', { opacity: 0 });

const heroSection = document.querySelector('.hero-section');
const aboutSection = document.querySelector('.about-section');
const projectsSection = document.querySelector('.projects-section');
const contactSection = document.querySelector('.contact-section');
const navHome = document.getElementById('nav-home');
const navAbout = document.getElementById('nav-about');
const navShowcase = document.getElementById('nav-showcase');
const navContact = document.getElementById('nav-contact');
const viewProjectsBtn = document.querySelector('.primary-btn');

const heroBadge = document.querySelector('.hero-badge');
const titleLines = document.querySelectorAll('.title-line');
const heroRoles = document.querySelector('.hero-roles');
const heroSubtitle = document.querySelector('.hero-subtitle');
const heroActions = document.querySelector('.hero-actions');

gsap.set([heroBadge, titleLines, heroRoles, heroSubtitle, heroActions], { y: 30, opacity: 0 });

// ============================================
// Web Audio API Synthesizer (No external assets needed)
// ============================================
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
try {
    if (AudioContext) {
        audioCtx = new AudioContext();
    }
} catch {
    audioCtx = null;
}
let isSoundEnabled = true;

const soundToggleBtn = document.getElementById('sound-toggle');
const soundIconOn = document.querySelector('.sound-icon-on');
const soundIconOff = document.querySelector('.sound-icon-off');

if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
        isSoundEnabled = !isSoundEnabled;
        if (isSoundEnabled) {
            soundIconOn.style.display = 'block';
            soundIconOff.style.display = 'none';
            if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
            playHoverSound(); // feedback
        } else {
            soundIconOn.style.display = 'none';
            soundIconOff.style.display = 'block';
        }
    });
}

function playHoverSound() {
    if (!isSoundEnabled || !audioCtx || audioCtx.state === 'suspended') return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.05);
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

// ============================================
// Custom Cursor Logic
// ============================================
const cursorDot = document.querySelector('.custom-cursor-dot');
const cursorRing = document.querySelector('.custom-cursor-ring');
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let ringPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    // Dot follows instantly
    gsap.set(cursorDot, { x: mouse.x, y: mouse.y });
    // Resume audio context on first user interaction if suspended (browser policy)
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
});

// Ring follows with GSAP ticker for smooth trailing
gsap.ticker.add(() => {
    ringPos.x += (mouse.x - ringPos.x) * 0.15;
    ringPos.y += (mouse.y - ringPos.y) * 0.15;
    gsap.set(cursorRing, { x: ringPos.x, y: ringPos.y });
});

// Cursor Hover States
const hoverElements = document.querySelectorAll('a, button, .nav-logo, .nav-cat-btn, .project-card, .community-banner, .sound-toggle');
hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('hover');
        playHoverSound();
    });
    el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('hover');
    });
});

// ============================================
// Magnetic Buttons
// ============================================
const magneticElements = document.querySelectorAll('.nav-item a, .nav-logo, .primary-btn, .project-btn, .nav-cat-btn');

magneticElements.forEach(elem => {
    elem.addEventListener('mousemove', (e) => {
        const rect = elem.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distanceX = e.clientX - centerX;
        const distanceY = e.clientY - centerY;
        
        // Pull strength (0.3 = 30% of distance from center)
        const pullX = distanceX * 0.3;
        const pullY = distanceY * 0.3;
        
        gsap.to(elem, {
            x: pullX,
            y: pullY,
            duration: 0.4,
            ease: "power2.out"
        });
    });

    elem.addEventListener('mouseleave', () => {
        gsap.to(elem, {
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.3)"
        });
    });
});

// ============================================
// 3D Card Tilt Effect
// ============================================
function apply3DTilt(elements) {
    elements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -10; // Max 10 deg tilt
            const rotateY = ((x - centerX) / centerX) * 10;
            
            gsap.to(el, {
                rotateX: rotateX,
                rotateY: rotateY,
                transformPerspective: 1000,
                duration: 0.4,
                ease: "power2.out"
            });
        });
        
        el.addEventListener('mouseleave', () => {
            gsap.to(el, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.6,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });
}
// Apply to project cards and bento items once they are loaded
setTimeout(() => {
    apply3DTilt(document.querySelectorAll('.project-card, .bento-item, .community-banner'));
}, 1000);


// ============================================
// Preload ALL textures before creating the material
// This prevents the sword from appearing black while textures stream in
// ============================================
let katanaMaterial = null;

async function preloadAndStart() {
    // Load all textures in parallel
    const [baseColorMap, metallicMap, normalMap, roughnessMap] = await Promise.all([
        loadTextureAsync(textureLoader, '/model/BaseColor.png'),
        loadTextureAsync(textureLoader, '/model/Metallic.png'),
        loadTextureAsync(textureLoader, '/model/Normal.png'),
        loadTextureAsync(textureLoader, '/model/Roughness.png'),
    ]);

    baseColorMap.colorSpace = THREE.SRGBColorSpace;

    // Create material only AFTER all textures are fully loaded
    katanaMaterial = new THREE.MeshStandardMaterial({
        map: baseColorMap,
        metalnessMap: metallicMap,
        normalMap: normalMap,
        roughnessMap: roughnessMap,
        metalness: 1.0,
        roughness: 0.15,
        envMap: katanaEnvMap,
        envMapIntensity: 1.5
    });

    // Now start rendering and load the katana model
    animate();
    loadKatana();
}

// Kick off the preload pipeline
preloadAndStart().catch((err) => {
    console.error('Failed to preload 3D assets:', err);
});

function loadKatana() {
    fbxLoader.load(
        '/model/Sketchfab.fbx',
        (object) => {
            object.traverse((child) => {
                if (child.isMesh) {
                    child.material = katanaMaterial;
                    // Shadow removed as requested
                }
            });

            katanaPivot = new THREE.Group();
            const innerGroup = new THREE.Group();
            const box = new THREE.Box3().setFromObject(object);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            object.position.set(-center.x, -center.y, -center.z);

            innerGroup.add(object);
            innerGroup.rotation.set(0, 0, 0); 
            katanaPivot.add(innerGroup);

            const maxDim = Math.max(size.x, size.y, size.z);
            const isMobile = window.innerWidth <= 768;
            const sliceScale = isMobile ? 12 / maxDim : 18 / maxDim;
            
            // Glint light attached to the sword for the Razor-Edge effect
            const glintLight = new THREE.PointLight(0xffffff, 0, maxDim * 2);
            innerGroup.add(glintLight);
            
            // Start it slightly smaller so it can zoom in during reveal
            katanaPivot.scale.setScalar(5 / maxDim);
            katanaPivot.position.z = 0;
            // Initial positioning for the slicing effect
            // Katana starts huge and at the top-left corner
            katanaPivot.position.set(-15, 15, 2); 
            katanaPivot.rotation.set(0, 0, -Math.PI / 4); // Pointed exactly along the -45deg cut line
            katanaPivot.scale.setScalar(sliceScale); 
            
            scene.add(katanaPivot);
            
            const tl = gsap.timeline();
            
            // Turn on lights immediately so we can see the blade during the strike
            tl.to(mainLight, { intensity: 2.0, duration: 0.1 }, 0);
            tl.to(borderGlintLight, { intensity: 5.0, duration: 0.1 }, 0);
            
            // 1. The 3D Katana Strike! Fast swipe to bottom-right
            tl.to(katanaPivot.position, {
                x: 15,
                y: -15,
                duration: 0.4,
                ease: "power2.in"
            }, 0.2); // Start at 0.2s to give a tiny breath

            // 2. Exactly as the sword crosses the center, the glowing neon line slashes across
            tl.to('#loading-cut', { x: '0%', duration: 0.2, ease: "none" }, 0.4);
            
            // The split starts right after the cut finishes
            const revealTime = 0.6;

            // Fade out the glowing cut line softly as the screen splits
            tl.to('#loading-cut', { height: 40, opacity: 0, duration: 0.6, ease: "power2.out" }, revealTime);

            // Diagonal Screen Split (since the container is rotated, yPercent handles the perpendicular sliding perfectly)
            tl.to('#loading-top', { yPercent: -50, duration: 2.5, ease: "expo.inOut" }, revealTime);
            tl.to('#loading-bottom', { yPercent: 50, duration: 2.5, ease: "expo.inOut" }, revealTime);

            // Fade out the whole overlay
            tl.to('#loading-overlay', { 
                opacity: 0, 
                duration: 1.0, 
                onComplete: () => document.getElementById('loading-overlay').style.display = 'none' 
            }, revealTime + 1.0);

            // 3. The Katana rapidly resets to the background while the screen splits
            // We also instantly drop the canvas z-index so the Katana is now BEHIND the splitting screen and UI!
            tl.set('#bg-canvas-container', { zIndex: -1 }, revealTime);
            tl.set(katanaPivot.position, { x: 0, y: 0, z: -30 }, revealTime);
            tl.set(katanaPivot.rotation, { x: Math.PI * 2, y: -Math.PI, z: Math.PI / 2 }, revealTime);

            const finalRotationZ = isMobile ? Math.PI / 2 : 0;
            // 4. Spin into place very smoothly with a huge flourish
            tl.to(katanaPivot.rotation, {
                x: 0,
                y: 0,
                z: finalRotationZ,
                duration: 3.5,
                ease: "expo.out"
            }, revealTime);

            tl.to(katanaPivot.position, {
                z: 0,
                duration: 3.5,
                ease: "expo.out"
            }, revealTime);

            const finalScale = isMobile ? 7 / maxDim : 11 / maxDim;
            tl.to(katanaPivot.scale, {
                x: finalScale,
                y: finalScale,
                z: finalScale,
                duration: 3.5,
                ease: "expo.out",
                onComplete: () => {
                    currentPhase = 'idle';
                    
                    // Start Razor-Edge Glint Animation Loop
                    // Blade lies roughly along the local Y axis in this FBX
                    const glintTl = gsap.timeline({ repeat: -1, repeatDelay: 6 });
                    glintTl.fromTo(glintLight.position, 
                        { y: -size.y / 2, x: 0, z: 0 }, 
                        { y: size.y / 2, x: 0, z: 0, duration: 1.5, ease: "power2.inOut" }
                    );
                    glintTl.fromTo(glintLight, 
                        { intensity: 0 }, 
                        { intensity: 50, duration: 0.75, yoyo: true, repeat: 1, ease: "power2.inOut" }, 
                        "<" // Start at the same time as position animation
                    );
                }
            }, revealTime);

            // Reveal Navbar as a falling ball (Starts after screen split is completely done)
            tl.to(navbar, {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: "bounce.out"
            }, revealTime + 2.0);

            // Ball expands into full navbar
            tl.to(navbar, {
                width: "90%",
                duration: 0.7,
                ease: "expo.inOut"
            }, revealTime + 2.6);

            // Fade in border and inner content
            tl.to(['.nav-inner', '.nav-border'], {
                opacity: 1,
                scale: 1,
                duration: 0.5,
                ease: "power2.out",
                onComplete: () => {
                    navbar.style.pointerEvents = 'auto';
                    gsap.set(navbar, { clearProps: "width" }); 
                }
            }, revealTime + 2.9);

            // Reveal Hero Elements Elegantly
            tl.to(heroBadge, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, revealTime + 3.0)
              .to(titleLines, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power4.out" }, revealTime + 3.1)
              .to(heroRoles, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, revealTime + 3.2)
              .to(heroSubtitle, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, revealTime + 3.3)
              .to(heroActions, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, revealTime + 3.4);        }
    );
}

// ============================================
// Render Loop (started only after textures are preloaded)
// ============================================
function animate() {
    requestAnimationFrame(animate);

    if (currentPhase === 'idle' && katanaPivot) {
        // Smooth rotation in place along its own local long axis
        katanaPivot.children[0].rotation.x -= 0.005;
    }

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================
// Navigation Logic
// ============================================
if (navHome && navAbout && navShowcase) {
    // Nav Listeners for slow, premium scrolling
    const appContent = document.querySelector('.app-content');
    
    navHome.addEventListener('click', (e) => {
        e.preventDefault();
        gsap.to(appContent, { scrollTop: 0, duration: 1.5, ease: "power3.inOut" });
    });

    navShowcase.addEventListener('click', (e) => {
        e.preventDefault();
        gsap.to(appContent, { scrollTop: document.getElementById('projects').offsetTop, duration: 1.5, ease: "power3.inOut" });
    });

    navAbout.addEventListener('click', (e) => {
        e.preventDefault();
        gsap.to(appContent, { scrollTop: document.getElementById('about').offsetTop, duration: 1.5, ease: "power3.inOut" });
    });

    if (navContact) {
        navContact.addEventListener('click', (e) => {
            e.preventDefault();
            gsap.to(appContent, { scrollTop: document.getElementById('contact').offsetTop, duration: 1.5, ease: "power3.inOut" });
        });
    }

    if (viewProjectsBtn) {
        viewProjectsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            gsap.to(appContent, { scrollTop: document.getElementById('projects').offsetTop, duration: 1.5, ease: "power3.inOut" });
        });
    }

    // Initial state for about section elements
    const aboutElements = ['.premium-avatar-box', '.premium-title', '.bio-label', '.premium-text', '.p-skill'];
    gsap.set(aboutElements, { y: 30, opacity: 0 });
    
    const projectElements = ['.projects-section .section-title', '.project-card', '.community-banner'];
    gsap.set(projectElements, { y: 30, opacity: 0 });

    const contactElements = ['.contact-section .section-title', '.bento-item'];
    gsap.set(contactElements, { y: 30, opacity: 0 });

    // Intersection Observer for GSAP Animations
    const observerOptions = {
        root: document.querySelector('.app-content'),
        threshold: 0.15 // Lowered to 0.15 so tall sections (like Projects on mobile) can still trigger
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.id === 'about') {
                    // Animate About Elements In
                    gsap.to(['.premium-avatar-box', '.premium-title', '.bio-label', '.premium-text'], {
                        y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out', overwrite: 'auto'
                    });
                    gsap.to('.p-skill', {
                        y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'back.out(1.5)', overwrite: 'auto', delay: 0.2, clearProps: 'transform'
                    });
                } else if (entry.target.id === 'hero') {
                    // Animate Hero In
                    if (currentPhase === 'idle') {
                        gsap.to([heroBadge, titleLines, heroRoles, heroSubtitle, heroActions], {
                            y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out", overwrite: 'auto'
                        });
                    }
                } else if (entry.target.id === 'projects') {
                    // Animate Projects In
                    gsap.to('.projects-section .section-title', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
                    gsap.to('.project-card', { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'back.out(1.2)', delay: 0.2, overwrite: 'auto' });
                    gsap.to('.community-banner', { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'back.out(1.2)', delay: 0.6, overwrite: 'auto' });
                } else if (entry.target.id === 'contact') {
                    // Animate Contact In
                    gsap.to('.contact-section .section-title', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
                    gsap.to('.bento-item', { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'back.out(1.2)', delay: 0.1, overwrite: 'auto' });
                }
            } else {
                // Section is scrolling out of view, fade ONLY its own elements out
                if (entry.target.id === 'hero') {
                    gsap.to([heroBadge, titleLines, heroRoles, heroSubtitle, heroActions], { y: -30, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'power2.in', overwrite: 'auto' });
                } else if (entry.target.id === 'about') {
                    gsap.to(aboutElements, { y: 30, opacity: 0, duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
                } else if (entry.target.id === 'projects') {
                    gsap.to(projectElements, { y: 30, opacity: 0, duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
                } else if (entry.target.id === 'contact') {
                    gsap.to(contactElements, { y: 30, opacity: 0, duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
                }
            }
        });
    }, observerOptions);

    sectionObserver.observe(heroSection);
    sectionObserver.observe(aboutSection);
    if (projectsSection) sectionObserver.observe(projectsSection);
    if (contactSection) sectionObserver.observe(contactSection);
}

// ============================================
// Custom Notification Toast System
// ============================================
function showNotification(message) {
    const container = document.getElementById('notification-container');
    if (!container) return;

    const safeMessage = String(message ?? '');

    // Spam prevention: Check if a toast with this message is already showing
    const existingToasts = container.querySelectorAll('.custom-toast');
    for (let t of existingToasts) {
        const msgEl = t.querySelector('.toast-message');
        if (msgEl && msgEl.textContent === safeMessage) {
            // Already showing this message, just give it a little shake
            t.classList.remove('shake');
            void t.offsetWidth; // trigger reflow to restart animation
            t.classList.add('shake');
            return;
        }
    }

    // Limit maximum toasts to 3 to prevent screen clutter
    if (existingToasts.length >= 3) {
        const oldest = existingToasts[0];
        oldest.classList.remove('show');
        setTimeout(() => {
            if (oldest.parentNode) oldest.parentNode.removeChild(oldest);
        }, 400); // match CSS transition duration
    }

    const toast = document.createElement('div');
    toast.className = 'custom-toast';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'toast-icon';
    iconWrap.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    const msgWrap = document.createElement('div');
    msgWrap.className = 'toast-message';
    msgWrap.textContent = safeMessage;

    toast.appendChild(iconWrap);
    toast.appendChild(msgWrap);

    container.appendChild(toast);

    // Trigger reflow to ensure the transition happens
    toast.offsetHeight;

    // Show it
    toast.classList.add('show');

    // Remove it after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        toast.addEventListener('transitionend', () => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        });
    }, 3000);
}

window.showNotification = showNotification;

document.querySelectorAll('[data-notify]').forEach((btn) => {
    btn.addEventListener('click', () => {
        showNotification(btn.getAttribute('data-notify'));
    });
});

const copyDiscordBtn = document.getElementById('copy-discord-btn');
if (copyDiscordBtn) {
    copyDiscordBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const handle = copyDiscordBtn.getAttribute('data-copy') || 'y62k';
        try {
            await navigator.clipboard.writeText(handle);
            showNotification('Discord username copied!');
        } catch {
            showNotification(`Discord username: @${handle}`);
        }
    });
}

// ============================================
// Dynamic Scroll Colors
// ============================================
// Set up GSAP to watch the scrolling .app-content container
ScrollTrigger.defaults({
    scroller: ".app-content"
});

// 1. About Section (Subtle Ice Blue)
gsap.to(".bg-about", {
    opacity: 1,
    scrollTrigger: {
        trigger: "#about",
        start: "top center",
        end: "bottom center",
        scrub: 1
    }
});

// 2. Projects Section (Subtle Dark Crimson)
gsap.to(".bg-projects", {
    opacity: 1,
    scrollTrigger: {
        trigger: "#projects",
        start: "top center",
        end: "bottom center",
        scrub: 1
    }
});

// 3. Contact Section (Dark Purple)
gsap.to(".bg-contact", {
    opacity: 1,
    scrollTrigger: {
        trigger: "#contact",
        start: "top center",
        end: "bottom center",
        scrub: 1
    }
});
