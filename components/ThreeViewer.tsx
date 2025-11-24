import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface ThreeViewerProps {
    type?: 'cube' | 'sphere' | 'torus' | 'icosahedron';
}

const ThreeViewer: React.FC<ThreeViewerProps> = ({ type = 'icosahedron' }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // Scene Setup
        const scene = new THREE.Scene();
        // Transparent background
        
        const camera = new THREE.PerspectiveCamera(75, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
        camera.position.z = 2.5;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        containerRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.enableZoom = true;
        controls.enablePan = false;

        // Geometry based on type
        let geometry;
        switch(type) {
            case 'cube': geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2); break;
            case 'sphere': geometry = new THREE.SphereGeometry(0.8, 32, 32); break;
            case 'torus': geometry = new THREE.TorusKnotGeometry(0.6, 0.2, 100, 16); break;
            default: geometry = new THREE.IcosahedronGeometry(0.9, 0);
        }

        // Material - Techy wireframe hybrid
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x14ffec, 
            emissive: 0x072e2b,
            shininess: 100,
            flatShading: true,
        });
        
        const wireframeMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xff0080, 
            wireframe: true, 
            transparent: true, 
            opacity: 0.3 
        });

        const mesh = new THREE.Mesh(geometry, material);
        const wireframe = new THREE.Mesh(geometry, wireframeMaterial);
        
        // Group them
        const group = new THREE.Group();
        group.add(mesh);
        group.add(wireframe);
        scene.add(group);

        // Lights
        const light = new THREE.DirectionalLight(0xffffff, 3);
        light.position.set(2, 2, 5);
        scene.add(light);
        
        // Soft ambient light to reduce harsh shadows
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);
        
        const blueLight = new THREE.PointLight(0x14ffec, 2, 10);
        blueLight.position.set(-2, -2, 2);
        scene.add(blueLight);

        // Resize Handler
        const handleResize = () => {
            if (!containerRef.current || !rendererRef.current) return;
            const w = containerRef.current.clientWidth;
            const h = containerRef.current.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            rendererRef.current.setSize(w, h);
        };
        
        window.addEventListener('resize', handleResize);

        // Animation Loop
        let frameId: number;
        const animate = () => {
            frameId = requestAnimationFrame(animate);
            
            group.rotation.x += 0.005;
            group.rotation.y += 0.005;

            controls.update();
            renderer.render(scene, camera);
        };

        animate();

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(frameId);
            if (containerRef.current && renderer.domElement) {
                containerRef.current.removeChild(renderer.domElement);
            }
            geometry.dispose();
            material.dispose();
            wireframeMaterial.dispose();
            renderer.dispose();
        };
    }, [type]);

    return (
        <div ref={containerRef} className="w-full h-full cursor-move relative bg-gray-900/50">
            <div className="absolute bottom-2 right-2 text-[10px] text-brand-cyan/50 font-mono pointer-events-none">
                CLICK + DRAG TO ROTATE
            </div>
        </div>
    );
};

export default ThreeViewer;