
import React, { useEffect, useRef } from 'react';

interface ParticleBackgroundProps {
  godMode?: boolean;
}

const ParticleBackground: React.FC<ParticleBackgroundProps> = ({ godMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Configuration
    const baseParticleCount = Math.min(180, Math.floor((width * height) / 8000)); 
    const connectionDistance = 160;
    const mouseRepelDistance = 200;
    
    // Physics Config
    const dragCoefficient = 0.04;
    const buoyancySpeed = 0.3;
    const springStrength = 0.005;
    
    // Color Config (RGB)
    const cyanColor = { r: 20, g: 255, b: 236 }; 
    const pinkColor = { r: 255, g: 0, b: 128 }; 
    const goldColor = { r: 255, g: 215, b: 0 };
    
    let baseColor = cyanColor;
    let activeColor = pinkColor;

    interface Particle {
      x: number;
      y: number;
      originX: number;
      originY: number;
      vx: number;
      vy: number;
      size: number;
      mass: number;
      energy: number; 
    }

    const particles: Particle[] = [];

    // Initialize particles
    for (let i = 0; i < baseParticleCount; i++) {
      const size = Math.random() * 4 + 1.5; 
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      
      particles.push({
        x: startX,
        y: startY,
        originX: startX,
        originY: startY,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: size,
        mass: size,
        energy: 0,
      });
    }

    let mouseX = -1000;
    let mouseY = -1000;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    const rotate = (velocity: { x: number; y: number }, angle: number) => {
      return {
        x: velocity.x * Math.cos(angle) - velocity.y * Math.sin(angle),
        y: velocity.x * Math.sin(angle) + velocity.y * Math.cos(angle),
      };
    };

    const resolveCollision = (p1: Particle, p2: Particle) => {
      const xVelocityDiff = p1.vx - p2.vx;
      const yVelocityDiff = p1.vy - p2.vy;
      const xDist = p2.x - p1.x;
      const yDist = p2.y - p1.y;

      if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {
        const angle = -Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const m1 = p1.mass;
        const m2 = p2.mass;
        const u1 = rotate({ x: p1.vx, y: p1.vy }, angle);
        const u2 = rotate({ x: p2.vx, y: p2.vy }, angle);
        
        const v1 = { x: (u1.x * (m1 - m2)) / (m1 + m2) + (u2.x * 2 * m2) / (m1 + m2), y: u1.y };
        const v2 = { x: (u2.x * (m1 - m2)) / (m1 + m2) + (u1.x * 2 * m2) / (m1 + m2), y: u2.y };

        const vFinal1 = rotate(v1, -angle);
        const vFinal2 = rotate(v2, -angle);

        p1.vx = vFinal1.x;
        p1.vy = vFinal1.y;
        p2.vx = vFinal2.x;
        p2.vy = vFinal2.y;

        const distance = Math.sqrt(xDist*xDist + yDist*yDist);
        const overlap = (p1.size + p2.size) - distance;
        if (overlap > 0) {
            const correctionAmount = overlap / 2;
            const nX = xDist / distance;
            const nY = yDist / distance;
            p1.x -= nX * correctionAmount;
            p1.y -= nY * correctionAmount;
            p2.x += nX * correctionAmount;
            p2.y += nY * correctionAmount;
        }

        const totalEnergy = Math.max(p1.energy, p2.energy, 0.8);
        p1.energy = totalEnergy;
        p2.energy = totalEnergy;
      }
    };

    const animate = () => {
      // Update colors based on prop
      if (godMode) {
        baseColor = goldColor;
        activeColor = { r: 255, g: 255, b: 255 };
      } else {
        baseColor = cyanColor;
        activeColor = pinkColor;
      }

      ctx.clearRect(0, 0, width, height);
      
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.originY -= buoyancySpeed;
        if (p.originY < -50) {
            p.originY = height + 50;
            p.originX = Math.random() * width; 
            p.y = p.originY; 
            p.x = p.originX;
        }

        const homeDx = p.originX - p.x;
        const homeDy = p.originY - p.y;
        p.vx += homeDx * springStrength;
        p.vy += homeDy * springStrength;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const distanceToMouse = Math.sqrt(dx * dx + dy * dy);

        if (distanceToMouse < mouseRepelDistance) {
          const forceDirectionX = dx / distanceToMouse;
          const forceDirectionY = dy / distanceToMouse;
          const force = (mouseRepelDistance - distanceToMouse) / mouseRepelDistance;
          const repulsionStrength = 0.8;
          
          p.vx -= forceDirectionX * force * repulsionStrength;
          p.vy -= forceDirectionY * force * repulsionStrength;
          p.energy = Math.min(p.energy + 0.05, 1);
        }

        p.vx *= (1 - dragCoefficient);
        p.vy *= (1 - dragCoefficient);
        p.x += p.vx;
        p.y += p.vy;

        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const distSq = Math.pow(p.x - p2.x, 2) + Math.pow(p.y - p2.y, 2);
            const radiusSum = p.size + p2.size;
            if (distSq < radiusSum * radiusSum) {
                resolveCollision(p, p2);
            }
        }

        p.energy *= 0.96; 

        const r = Math.round(baseColor.r + (activeColor.r - baseColor.r) * p.energy);
        const g = Math.round(baseColor.g + (activeColor.g - baseColor.g) * p.energy);
        const b = Math.round(baseColor.b + (activeColor.b - baseColor.b) * p.energy);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.globalAlpha = 0.8 + (p.energy * 0.2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            ctx.beginPath();
            const p1 = particles[i];
            const energyLevel = (p1.energy + particles[j].energy) / 2;
            
            const r = Math.round(baseColor.r + (activeColor.r - baseColor.r) * energyLevel);
            const g = Math.round(baseColor.g + (activeColor.g - baseColor.g) * energyLevel);
            const b = Math.round(baseColor.b + (activeColor.b - baseColor.b) * energyLevel);

            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.12 * (1 - distance / connectionDistance) + (energyLevel * 0.2)})`;
            ctx.lineWidth = 1 + (energyLevel * 1.5);
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationId);
    };
  }, [godMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none transition-colors duration-1000"
      style={{ zIndex: 0 }}
    />
  );
};

export default ParticleBackground;
