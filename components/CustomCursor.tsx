
import React, { useEffect, useState } from 'react';

interface CustomCursorProps {
    godMode?: boolean;
}

const CustomCursor: React.FC<CustomCursorProps> = ({ godMode = false }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  useEffect(() => {
    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Check if target is clickable (link, button, input)
      const isClickable = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' ||
        target.closest('a') || 
        target.closest('button');
      
      setIsHovering(!!isClickable);
    };

    window.addEventListener('mousemove', updatePosition);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', updatePosition);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  // Don't render on touch devices roughly
  if (typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      return null;
  }

  if (godMode) {
      return (
        <>
            {/* Tactical Crosshair Center */}
            <div 
                className="fixed top-0 left-0 w-1 h-1 bg-brand-gold pointer-events-none z-[9999] transition-transform duration-75"
                style={{
                    transform: `translate(${position.x}px, ${position.y}px)`,
                }}
            />
            
            {/* Rotating Reticle */}
            <div 
                className={`fixed top-0 left-0 border border-brand-gold rounded-full pointer-events-none z-[9998] transition-all duration-100 ease-out flex items-center justify-center ${isClicking ? 'scale-75' : 'scale-100'}`}
                style={{
                    width: '40px',
                    height: '40px',
                    left: -20,
                    top: -20,
                    transform: `translate(${position.x}px, ${position.y}px)`,
                }}
            >
                {/* Cross lines */}
                <div className="absolute w-full h-[1px] bg-brand-gold/50"></div>
                <div className="absolute h-full w-[1px] bg-brand-gold/50"></div>
                
                {/* Spinning Ring */}
                <div className={`absolute inset-0 border-t-2 border-brand-gold rounded-full animate-spin ${isHovering ? 'border-brand-gold' : 'border-brand-gold/30'}`}></div>
            </div>
            
            {/* Target Data Text */}
            <div 
                className="fixed top-0 left-0 text-[8px] font-mono text-brand-gold pointer-events-none z-[9998] ml-6 mt-6"
                style={{
                    transform: `translate(${position.x}px, ${position.y}px)`,
                }}
            >
                X:{position.x} Y:{position.y}
                {isHovering && <div className="text-white bg-red-600 px-1 mt-1">TARGET_LOCKED</div>}
            </div>
        </>
      );
  }

  return (
    <>
      {/* Main Dot */}
      <div 
        className="fixed top-0 left-0 w-2 h-2 bg-brand-cyan rounded-full pointer-events-none z-[9999] mix-blend-difference transition-transform duration-100 ease-out"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${isHovering ? 0 : 1})`,
        }}
      />
      
      {/* Trailing Ring */}
      <div 
        className={`fixed top-0 left-0 border border-brand-cyan rounded-full pointer-events-none z-[9998] transition-all duration-300 ease-out mix-blend-difference ${
            isHovering ? 'bg-brand-cyan/20 border-brand-pink' : 'bg-transparent'
        }`}
        style={{
          width: isHovering ? '48px' : '32px',
          height: isHovering ? '48px' : '32px',
          left: - (isHovering ? 24 : 16), // Center offset
          top: - (isHovering ? 24 : 16), // Center offset
          transform: `translate(${position.x}px, ${position.y}px) scale(${isClicking ? 0.8 : 1})`,
        }}
      />
    </>
  );
};

export default CustomCursor;
