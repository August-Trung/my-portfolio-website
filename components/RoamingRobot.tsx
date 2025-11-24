
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Send, Minimize2, Bot } from 'lucide-react';
import { useSound } from '../context/SoundContext';

interface RoamingRobotProps {
    godMode?: boolean;
}

interface Message {
    id: string;
    type: 'user' | 'ai';
    text: string;
}

// --- KNOWLEDGE BASE ---
const normalize = (str: string) => {
    return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9\s]/g, "").trim();
}

const INTENT_DB = [
    { patterns: ['hello', 'hi', 'chao', 'xin chao'], response: "Greetings! I am Unit A-817. I monitor this portfolio. How can I assist?" },
    { patterns: ['who are you', 'ban la ai'], response: "I am an autonomous 3D construct designed by August. I enjoy patrolling the DOM." },
    { patterns: ['skill', 'tech', 'stack', 'ky nang'], response: "August specializes in: React, Three.js, TypeScript, Next.js, and Node.js." },
    { patterns: ['price', 'gia', 'cost', 'rate'], response: "Freelance rates vary by project scope. Please use the contact form for a quote!" },
    { patterns: ['contact', 'lien he', 'mail', 'sdt'], response: "Email: contact@augusttrung.com. Or use the Direct Uplink below." },
    { patterns: ['project', 'du an', 'work'], response: "The Projects section features 3D interactive demos. Check them out!" },
    { patterns: ['god mode', 'konami'], response: "Try the Konami Code: ↑ ↑ ↓ ↓ ← → ← → B A." },
];

// Helper to generate a gradient texture for the beam fade-out
const getBeamTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    if (context) {
        const gradient = context.createLinearGradient(0, 0, 0, 64);
        // Top (near face) is visible, Bottom (far) is transparent
        gradient.addColorStop(0, 'rgba(255,255,255,0)'); 
        gradient.addColorStop(0.2, 'rgba(255,255,255,1)'); 
        gradient.addColorStop(1, 'rgba(255,255,255,0)'); 
        context.fillStyle = gradient;
        context.fillRect(0, 0, 32, 64);
    }
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
};

const RoamingRobot: React.FC<RoamingRobotProps> = ({ godMode = false }) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 'init', type: 'ai', text: "Unit A-817 Online. Systems Nominal." }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    
    // Robot Mood State: 'neutral' | 'processing' | 'happy'
    const [robotMood, setRobotMood] = useState<'neutral' | 'processing'>('neutral');

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { play } = useSound();

    // Mouse Tracking
    const mouseRef = useRef({ x: 0, y: 0 });

    // Physics State for Smooth Movement (X, Y, Z)
    const robotState = useRef({
        // Initialize roughly in center to avoid corner bias
        x: window.innerWidth / 2 - 200,
        y: window.innerHeight / 2 - 200,
        z: 0, // Depth (0 = Close/Normal, 1 = Far)
        
        vx: 0, 
        vy: 0, 
        vz: 0,

        targetX: window.innerWidth / 2 - 200,
        targetY: window.innerHeight / 2 - 200,
        targetZ: 0,

        tiltX: 0,
        tiltY: 0,
        idleTimer: 0,
        isMoving: false,
        scanTarget: null as HTMLElement | null, // Element being looked at
        
        // Blink State
        blinkTimer: 0,
        isBlinking: false
    });

    const primaryColor = godMode ? 'text-brand-gold' : 'text-brand-cyan';
    const borderColor = godMode ? 'border-brand-gold' : 'border-brand-cyan';

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        
        // SUMMON PROTOCOL: Double click to call robot
        const handleDoubleClick = (e: MouseEvent) => {
             play('success');
             robotState.current.targetX = e.clientX - 200; // Center offset adjusted for larger canvas
             robotState.current.targetY = e.clientY - 200;
             robotState.current.targetZ = 0; // Bring close
             robotState.current.isMoving = true;
             // Reset velocity for snappy response
             robotState.current.vx = 0;
             robotState.current.vy = 0;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('dblclick', handleDoubleClick);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('dblclick', handleDoubleClick);
        };
    }, [play]);

    // --- THREE.JS SCENE SETUP ---
    useEffect(() => {
        if (!mountRef.current) return;

        // INCREASED CANVAS SIZE TO PREVENT CLIPPING
        const width = 400; 
        const height = 400;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
        camera.position.z = 10; // Moved back slightly to account for larger FOV
        camera.position.y = 0;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mountRef.current.appendChild(renderer.domElement);

        // --- MATERIALS ---
        const armorColor = godMode ? 0xFFD700 : 0xFFFFFF;
        const glowColor = godMode ? 0xFF0000 : 0x14ffec;
        const eyeColor = godMode ? 0xFF0000 : 0x25E6FF;
        
        // High Gloss Armor
        const armorMat = new THREE.MeshPhysicalMaterial({ 
            color: armorColor,
            metalness: 0.2,
            roughness: 0.1,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
        });

        // Matte Black Inner Frame
        const frameMat = new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.7,
            metalness: 0.5
        });

        // Black Glass Visor
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x000000,
            metalness: 0.9,
            roughness: 0.0,
            transmission: 0.2, 
            transparent: true
        });

        // Neon Glow (Eyes)
        const eyeMat = new THREE.MeshBasicMaterial({ 
            color: eyeColor 
        });
        
        // Neon Glow (Body Accents)
        const neonMat = new THREE.MeshBasicMaterial({ 
            color: glowColor 
        });

        // Holographic Field
        const holoMat = new THREE.MeshBasicMaterial({
            color: glowColor,
            transparent: true,
            opacity: 0.15,
            side: THREE.DoubleSide,
            wireframe: true
        });

        // BEAM MATERIAL (Volumetric Light with Gradient)
        const beamTexture = getBeamTexture();
        const beamMat = new THREE.MeshBasicMaterial({
            color: eyeColor,
            transparent: true,
            opacity: 0.0, // Starts off
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false, // Don't occlude other transparent objects
            alphaMap: beamTexture, // Apply Fade Out Gradient
        });

        const robotGroup = new THREE.Group();
        
        // --- 1. HEAD UNIT ---
        const headGroup = new THREE.Group();
        headGroup.position.y = 0.8;
        robotGroup.add(headGroup);

        // Main Helmet
        const helmetGeo = new THREE.BoxGeometry(1.2, 0.9, 1.0);
        const positionAttribute = helmetGeo.attributes.position;
        const vertex = new THREE.Vector3();
        for ( let i = 0; i < positionAttribute.count; i ++ ) {
            vertex.fromBufferAttribute( positionAttribute, i );
            vertex.normalize().multiplyScalar( 0.65 );
            vertex.y *= 0.85;
            vertex.x *= 1.1;
            positionAttribute.setXYZ( i, vertex.x, vertex.y, vertex.z );
        }
        helmetGeo.computeVertexNormals();
        const helmet = new THREE.Mesh(helmetGeo, armorMat);
        helmet.castShadow = true;
        headGroup.add(helmet);

        // Visor
        const visorGeo = new THREE.SphereGeometry(0.58, 32, 32);
        const visor = new THREE.Mesh(visorGeo, glassMat);
        visor.scale.set(1.05, 0.7, 0.8);
        visor.position.z = 0.05;
        headGroup.add(visor);

        // Eyes (Separated for individual animation)
        const eyeGeo = new THREE.CapsuleGeometry(0.06, 0.2, 4, 8);
        const lEye = new THREE.Mesh(eyeGeo, eyeMat);
        lEye.position.set(-0.25, 0.05, 0.58);
        lEye.rotation.z = 0; // Vertical capsule
        headGroup.add(lEye);

        const rEye = new THREE.Mesh(eyeGeo, eyeMat);
        rEye.position.set(0.25, 0.05, 0.58);
        rEye.rotation.z = 0;
        headGroup.add(rEye);
        
        // HEADLIGHT / SCANNER
        // 1. Real Light (Illuminates Robot parts)
        const headLight = new THREE.SpotLight(eyeColor, 5, 20, 0.5, 0.5, 1);
        headLight.position.set(0, 0, 0.8); // Slightly in front of face
        headLight.target.position.set(0, 0, 10); 
        headGroup.add(headLight);
        headGroup.add(headLight.target);

        // 2. Volumetric Beam Mesh (Visible Scan Cone)
        // Cylinder with top radius small, bottom radius large, OPEN ENDED
        // UPDATED: Shortened beam length (Height 6, Radius 1.5)
        const beamGeo = new THREE.CylinderGeometry(0.1, 1.5, 6, 32, 1, true);
        beamGeo.translate(0, -3, 0); // Shift origin to top so it extends down/out
        beamGeo.rotateX(-Math.PI / 2); // Point forward Z
        const lightCone = new THREE.Mesh(beamGeo, beamMat);
        lightCone.position.set(0, 0, 0.6); // Emit from face
        headGroup.add(lightCone);

        // Halo Ring
        const haloGeo = new THREE.TorusGeometry(0.8, 0.02, 16, 64);
        const halo = new THREE.Mesh(haloGeo, neonMat);
        halo.position.z = -0.2;
        halo.rotation.x = Math.PI / 6;
        headGroup.add(halo);
        
        // Antennae
        const antStemGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3);
        const antBulbGeo = new THREE.SphereGeometry(0.04);
        
        const lAnt = new THREE.Group();
        lAnt.position.set(-0.4, 0.45, 0);
        lAnt.rotation.z = 0.3;
        lAnt.add(new THREE.Mesh(antStemGeo, frameMat));
        const lBulb = new THREE.Mesh(antBulbGeo, neonMat);
        lBulb.position.y = 0.15;
        lAnt.add(lBulb);
        headGroup.add(lAnt);

        const rAnt = new THREE.Group();
        rAnt.position.set(0.4, 0.45, 0);
        rAnt.rotation.z = -0.3;
        rAnt.add(new THREE.Mesh(antStemGeo, frameMat));
        const rBulb = new THREE.Mesh(antBulbGeo, neonMat);
        rBulb.position.y = 0.15;
        rAnt.add(rBulb);
        headGroup.add(rAnt);

        // --- 2. TORSO ---
        const torsoGroup = new THREE.Group();
        robotGroup.add(torsoGroup);

        const chestGeo = new THREE.CylinderGeometry(0.5, 0.3, 0.6, 6);
        const chest = new THREE.Mesh(chestGeo, armorMat);
        chest.position.y = 0.1;
        chest.castShadow = true;
        torsoGroup.add(chest);

        const coreGeo = new THREE.SphereGeometry(0.15, 16, 16);
        const core = new THREE.Mesh(coreGeo, neonMat);
        core.position.set(0, 0.1, 0.25);
        core.scale.z = 0.5;
        torsoGroup.add(core);

        const spineGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8);
        const spine = new THREE.Mesh(spineGeo, frameMat);
        spine.position.y = -0.2;
        torsoGroup.add(spine);

        const hipsGeo = new THREE.SphereGeometry(0.4, 32, 32);
        const hips = new THREE.Mesh(hipsGeo, armorMat);
        hips.position.y = -0.6;
        hips.scale.y = 0.6;
        torsoGroup.add(hips);

        const thrustGeo = new THREE.ConeGeometry(0.2, 0.5, 16, 1, true);
        const thruster = new THREE.Mesh(thrustGeo, neonMat);
        thruster.position.y = -0.9;
        thruster.rotation.x = Math.PI;
        robotGroup.add(thruster);

        // --- 3. ARMS ---
        const armGeo = new THREE.CapsuleGeometry(0.1, 0.4, 4, 8);
        const handGeo = new THREE.SphereGeometry(0.12, 16, 16);
        const shoulderGeo = new THREE.SphereGeometry(0.18, 16, 16);

        // Left Arm
        const lArmGroup = new THREE.Group();
        lArmGroup.position.set(-0.8, 0.2, 0);
        robotGroup.add(lArmGroup);
        lArmGroup.add(new THREE.Mesh(shoulderGeo, armorMat));
        const lForearm = new THREE.Mesh(armGeo, armorMat);
        lForearm.position.y = -0.5;
        lArmGroup.add(lForearm);
        const lHand = new THREE.Mesh(handGeo, frameMat);
        lHand.position.y = -0.9;
        lArmGroup.add(lHand);
        const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 8, 32), holoMat);
        wristRing.rotation.x = Math.PI/2;
        wristRing.position.y = -0.9;
        lArmGroup.add(wristRing);

        // Right Arm
        const rArmGroup = new THREE.Group();
        rArmGroup.position.set(0.8, 0.2, 0);
        robotGroup.add(rArmGroup);
        rArmGroup.add(new THREE.Mesh(shoulderGeo, armorMat));
        const rForearm = new THREE.Mesh(armGeo, armorMat);
        rForearm.position.y = -0.5;
        rArmGroup.add(rForearm);
        const rHand = new THREE.Mesh(handGeo, frameMat);
        rHand.position.y = -0.9;
        rArmGroup.add(rHand);
        const wristRingR = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 8, 32), holoMat);
        wristRingR.rotation.x = Math.PI/2;
        wristRingR.position.y = -0.9;
        rArmGroup.add(wristRingR);

        scene.add(robotGroup);

        // --- LIGHTING ---
        const dirLight = new THREE.DirectionalLight(0xffffff, 3);
        dirLight.position.set(5, 5, 10);
        scene.add(dirLight);
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);
        const backLight = new THREE.PointLight(glowColor, 2, 10);
        backLight.position.set(0, 2, -3);
        scene.add(backLight);
        const thrusterLight = new THREE.PointLight(glowColor, 1, 3);
        thrusterLight.position.y = -1.5;
        scene.add(thrusterLight);

        // --- ANIMATION LOOP ---
        const clock = new THREE.Clock();
        let frameId: number;

        const animate = () => {
            frameId = requestAnimationFrame(animate);
            const time = clock.getElapsedTime();

            // --- 0. EYE & MOOD ANIMATION ---
            const rs = robotState.current;
            
            // Random Blink Logic
            rs.blinkTimer += 0.01;
            if (rs.blinkTimer > 3 + Math.random() * 4) { // Blink every 3-7 seconds
                rs.isBlinking = true;
                rs.blinkTimer = 0;
            }

            if (rs.isBlinking) {
                // Shrink eyes
                lEye.scale.y = THREE.MathUtils.lerp(lEye.scale.y, 0.1, 0.4);
                rEye.scale.y = THREE.MathUtils.lerp(rEye.scale.y, 0.1, 0.4);
                if (lEye.scale.y < 0.15) rs.isBlinking = false; // Open again
            } else {
                // Return to open state
                lEye.scale.y = THREE.MathUtils.lerp(lEye.scale.y, 1, 0.4);
                rEye.scale.y = THREE.MathUtils.lerp(rEye.scale.y, 1, 0.4);
            }

            // Mood Colors
            if (robotMood === 'processing') {
                eyeMat.color.setHex(0xFFD700); // Yellow/Gold for thinking
                // Pulse size
                const pulse = 1 + Math.sin(time * 15) * 0.2;
                lEye.scale.x = pulse;
                rEye.scale.x = pulse;
            } else {
                eyeMat.color.setHex(godMode ? 0xFF0000 : 0x25E6FF);
                lEye.scale.x = THREE.MathUtils.lerp(lEye.scale.x, 1, 0.1);
                rEye.scale.x = THREE.MathUtils.lerp(rEye.scale.x, 1, 0.1);
            }


            // --- 1. PHYSICS (XYZ) ---
            if (!isChatOpen) {
                
                // Calculate distance to target (2D plane)
                const dx = rs.targetX - rs.x;
                const dy = rs.targetY - rs.y;
                // Z-Depth interpolation
                const dz = rs.targetZ - rs.z;
                
                const dist2D = Math.sqrt(dx*dx + dy*dy);
                const ARRIVAL_THRESHOLD = 50; 

                // Check arrival (Distance < Threshold AND Z-delta < 0.1)
                if (dist2D < ARRIVAL_THRESHOLD && Math.abs(dz) < 0.1) {
                    // IDLE: Pick new target
                    rs.isMoving = false;
                    rs.idleTimer++;
                    if (rs.idleTimer > 200) {
                        // UPDATED: Full Screen Range Logic
                        // The container is 400x400. Center is 200.
                        // We need to calculate targetX/Y such that the container can move to top-left (negative coords).
                        
                        const containerOffset = 200; // Half of container size
                        const padding = 50; // Padding from edge
                        
                        const minX = -containerOffset + padding;
                        const maxX = window.innerWidth - containerOffset - padding;
                        const minY = -containerOffset + padding;
                        const maxY = window.innerHeight - containerOffset - padding;
                        
                        rs.targetX = THREE.MathUtils.randFloat(minX, maxX);
                        rs.targetY = THREE.MathUtils.randFloat(minY, maxY);
                        
                        // Z-Axis Logic: 70% chance to stay at normal plane (0), 30% to change depth
                        if (Math.random() > 0.7) {
                            rs.targetZ = Math.random() * 0.5; 
                        } else {
                            rs.targetZ = 0; // Return/Stay at normal plane
                        }
                       
                        rs.idleTimer = 0;

                        // INTERACTION: Find a random prominent element to "scan"
                        const elements = document.querySelectorAll('h1, h2, .font-display');
                        if (elements.length > 0) {
                            const randEl = elements[Math.floor(Math.random() * elements.length)] as HTMLElement;
                            rs.scanTarget = randEl;
                        } else {
                            rs.scanTarget = null;
                        }
                    }
                } else {
                    // MOVING
                    rs.isMoving = true;
                    // Acceleration
                    rs.vx += dx * 0.0008; 
                    rs.vy += dy * 0.0008;
                    rs.vz += dz * 0.002; 
                    
                    const speed = Math.sqrt(rs.vx*rs.vx + rs.vy*rs.vy);
                    const maxSpeed = 5;
                    if (speed > maxSpeed) {
                        rs.vx = (rs.vx / speed) * maxSpeed;
                        rs.vy = (rs.vy / speed) * maxSpeed;
                    }
                }
                
                // Apply drag every frame to prevent overshoot/oscillation
                rs.vx *= 0.96; 
                rs.vy *= 0.96;
                rs.vz *= 0.95; 

                // Update position
                rs.x += rs.vx;
                rs.y += rs.vy;
                rs.z += rs.vz;

                // --- 2. TRANSFORMS ---
                
                // Scale based on Z (Depth)
                const scale = 1.2 - (rs.z * 0.6);
                
                robotGroup.rotation.x = 0.2 + (Math.sqrt(rs.vx*rs.vx + rs.vy*rs.vy) * 0.1); 
                robotGroup.rotation.z = -(rs.vx * 0.15); // Banking
                
                // Rotation Y: Face movement OR face scan target
                if (rs.isMoving) {
                    robotGroup.rotation.y = THREE.MathUtils.lerp(robotGroup.rotation.y, rs.vx * 0.1, 0.05);
                }

                // Float
                robotGroup.position.y = Math.sin(time * 2) * 0.1;
                thruster.scale.setScalar(0.8 + Math.random() * 0.4);
                halo.rotation.z = time * 0.5;

                // HEAD TRACKING / SCANNING
                if (!rs.isMoving && rs.scanTarget) {
                    // Look at DOM Element
                    const rect = rs.scanTarget.getBoundingClientRect();
                    const targetX = rect.left + rect.width / 2;
                    const targetY = rect.top + rect.height / 2;
                    
                    // Convert screen coords to relative rotation
                    const robotScreenX = rs.x;
                    const robotScreenY = rs.y;
                    
                    const lookX = (targetX - robotScreenX) * 0.003;
                    const lookY = (targetY - robotScreenY) * 0.003;

                    // Clamp
                    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, THREE.MathUtils.clamp(lookX, -1, 1), 0.1);
                    headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, THREE.MathUtils.clamp(lookY, -0.5, 0.5), 0.1);
                    
                    // HEADLIGHT INTENSITY ON
                    headLight.intensity = THREE.MathUtils.lerp(headLight.intensity, 8, 0.1);
                    
                    // PULSE BEAM
                    beamMat.opacity = 0.2 + Math.sin(time * 10) * 0.1; // Increased base opacity

                } else if (!rs.isMoving) {
                    // Look at Mouse if no scan target
                    const rect = containerRef.current?.getBoundingClientRect();
                    if (rect) {
                        const cx = rect.left + rect.width/2;
                        const cy = rect.top + rect.height/2;
                        const lookX = (mouseRef.current.x - cx) * 0.002;
                        const lookY = (mouseRef.current.y - cy) * 0.002;
                        headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, lookX, 0.1);
                        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, lookY, 0.1);
                    }
                    // HEADLIGHT DIM
                    headLight.intensity = THREE.MathUtils.lerp(headLight.intensity, 1, 0.1);
                    // BEAM OFF
                    beamMat.opacity = THREE.MathUtils.lerp(beamMat.opacity, 0, 0.1);
                } else {
                    // Reset head while moving
                    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, 0, 0.1);
                    headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, 0, 0.1);
                    headLight.intensity = THREE.MathUtils.lerp(headLight.intensity, 2, 0.1);
                    // BEAM OFF
                    beamMat.opacity = THREE.MathUtils.lerp(beamMat.opacity, 0, 0.1);
                }

                // Apply Scale to HTML Container to simulate depth
                if (containerRef.current) {
                    containerRef.current.style.transform = `translate(${rs.x}px, ${rs.y}px) scale(${scale})`;
                    containerRef.current.style.opacity = `${1 - (rs.z * 0.3)}`; 
                    containerRef.current.style.zIndex = rs.z > 0.5 ? "0" : "9000"; 
                }

            } else {
                // CHAT MODE: Reset to neutral close position
                robotState.current.targetZ = 0;
                robotState.current.z = THREE.MathUtils.lerp(robotState.current.z, 0, 0.1);
                
                if (containerRef.current) {
                     containerRef.current.style.transform = `translate(${robotState.current.x}px, ${robotState.current.y}px) scale(1.0)`;
                     containerRef.current.style.opacity = '1';
                     containerRef.current.style.zIndex = "9001";
                }

                // Idle Animations
                robotGroup.rotation.set(0,0,0);
                robotGroup.position.y = Math.sin(time * 3) * 0.05;
                halo.rotation.z += 0.05;
                rArmGroup.rotation.x = -Math.PI/2 + Math.sin(time * 5) * 0.1;
                rArmGroup.rotation.z = -0.5 + Math.sin(time * 10) * 0.3;
                
                // Look at user
                headGroup.rotation.set(0,0,0);
                headLight.intensity = 2;
                beamMat.opacity = 0; // Hide beam in chat
            }

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(frameId);
            if (mountRef.current && renderer.domElement) {
                mountRef.current.removeChild(renderer.domElement);
            }
            renderer.dispose();
            helmetGeo.dispose();
            armorMat.dispose();
            beamGeo.dispose();
            beamMat.dispose();
            beamTexture.dispose();
        };
    }, [godMode, isChatOpen, robotMood]);


    // --- CHAT UI LOGIC ---
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isChatOpen]);

    const handleSend = () => {
        if (!inputValue.trim()) return;
        play('click');
        const userMsg = inputValue.trim();
        setMessages(prev => [...prev, { id: Date.now().toString(), type: 'user', text: userMsg }]);
        setInputValue('');
        setIsTyping(true);
        setRobotMood('processing'); // Change eyes

        setTimeout(() => {
            let reply = "Processing...";
            const normInput = normalize(userMsg);
            
            let match = false;
            for (const intent of INTENT_DB) {
                if (intent.patterns.some(p => normInput.includes(p))) {
                    reply = intent.response;
                    match = true;
                    break;
                }
            }
            if (!match) reply = "I'm just a patrol bot. Ask me about Projects or Skills.";

            setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), type: 'ai', text: reply }]);
            setIsTyping(false);
            setRobotMood('neutral'); // Reset eyes
            play('success');
        }, 1000);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <>
            <div 
                ref={containerRef}
                className="fixed top-0 left-0 cursor-pointer touch-none transition-transform duration-75 will-change-transform drop-shadow-[0_0_15px_rgba(20,255,236,0.5)]"
                style={{ width: '400px', height: '400px', zIndex: 9000 }} // Increased container size
                onClick={() => {
                    if (!isChatOpen) {
                        setIsChatOpen(true);
                        play('click');
                    }
                }}
            >
                <div ref={mountRef} className="w-full h-full pointer-events-none" />
                {!isChatOpen && (
                    <div className={`absolute top-0 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap opacity-0 animate-[fadeIn_0.5s_ease-out_2s_forwards] pointer-events-none shadow-lg border backdrop-blur-md ${godMode ? 'bg-brand-gold/80 text-black border-white' : 'bg-black/50 text-brand-cyan border-brand-cyan/50'}`}>
                         A-817 PATROL (DBL-CLICK TO SUMMON)
                    </div>
                )}
            </div>

            {isChatOpen && (
                <div className={`fixed bottom-24 right-6 z-[9001] w-80 md:w-96 h-[400px] bg-black/95 backdrop-blur-xl border ${borderColor} rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col animate-[fadeIn_0.3s_ease-out] origin-bottom-right`}>
                    <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-white/5">
                        <div className="flex items-center gap-2">
                             <Bot size={18} className={godMode ? 'text-brand-gold' : 'text-brand-cyan'} />
                             <span className={`font-display font-bold text-sm ${primaryColor}`}>UNIT A-817</span>
                        </div>
                        <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-white">
                            <Minimize2 size={16} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/50">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-xs md:text-sm leading-relaxed ${
                                    msg.type === 'user' 
                                    ? 'bg-white/10 text-white border border-white/5' 
                                    : `bg-gray-800 ${primaryColor} border border-white/5`
                                }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                             <div className="text-gray-500 text-xs italic ml-2">Unit A-817 is processing...</div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 border-t border-white/10 bg-black flex gap-2">
                        <input 
                            type="text" 
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything..."
                            className="flex-1 bg-transparent border-none outline-none text-white text-sm font-mono"
                            autoFocus
                        />
                        <button onClick={handleSend} className={`${primaryColor} hover:text-white`}>
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default RoamingRobot;
