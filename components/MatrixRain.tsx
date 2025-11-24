
import React, { useEffect, useRef } from 'react';

interface MatrixRainProps {
    timeScale?: number;
}

const MatrixRain: React.FC<MatrixRainProps> = ({ timeScale = 1 }) => {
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

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$<>[]{}@#%&*';
    const fontSize = 14;
    const columns = width / fontSize;
    const drops: number[] = [];

    // Initialize drops
    for (let i = 0; i < columns; i++) {
      drops[i] = 1;
    }

    const draw = () => {
      // Semi-transparent black to create trail effect
      ctx.fillStyle = 'rgba(5, 5, 5, 0.05)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#FFD700'; // Brand Gold
      ctx.font = `${fontSize}px "JetBrains Mono"`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // Randomly make some characters brighter/white
        if (Math.random() > 0.95) {
             ctx.fillStyle = '#FFFFFF';
        } else {
             ctx.fillStyle = '#FFD700'; 
        }

        ctx.fillText(text, x, y);

        if (y > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    // Use setTimeout loop to control speed with timeScale
    let timeoutId: ReturnType<typeof setTimeout>;
    const loop = () => {
        draw();
        // Base speed is 33ms. Higher scale = Lower delay = Faster
        const delay = 33 / timeScale;
        timeoutId = setTimeout(loop, delay);
    };
    
    loop();

    const handleResize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, [timeScale]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      style={{ opacity: 0.15 }} // Keep it subtle so content is readable
    />
  );
};

export default MatrixRain;
