import React, { useState, useEffect, useRef } from 'react';

interface TextScrambleProps {
  text: string;
  className?: string;
  speed?: number; // ms per frame
  delay?: number; // delay before starting
}

const TextScramble: React.FC<TextScrambleProps> = ({ text, className = '', speed = 30, delay = 0 }) => {
  const [display, setDisplay] = useState(text);
  const [isAnimating, setIsAnimating] = useState(false);
  const chars = '!<>-_\\/[]{}—=+*^?#________';

  useEffect(() => {
    let frame = 0;
    let timeoutId: ReturnType<typeof setTimeout>;
    let frameId: number;

    const animate = () => {
      // Determine how many characters are "solved" based on progress
      // Reduced multiplier from 4 to 3 to speed up resolution
      const length = text.length;
      const totalFrames = length * 3; 
      
      let output = '';
      
      const progress = frame / totalFrames;
      const solvedCount = Math.floor(progress * length);

      for (let i = 0; i < length; i++) {
        if (i < solvedCount) {
          output += text[i];
        } else {
          // Add random char
          output += chars[Math.floor(Math.random() * chars.length)];
        }
      }

      setDisplay(output);

      if (frame < totalFrames) {
        frame++;
        timeoutId = setTimeout(() => {
             frameId = requestAnimationFrame(animate);
        }, speed);
      } else {
        setDisplay(text); // Ensure final state is clean
        setIsAnimating(false);
      }
    };

    // Start Animation
    const start = () => {
      setIsAnimating(true);
      frame = 0;
      animate();
    };

    const delayTimeout = setTimeout(start, delay);

    return () => {
      clearTimeout(delayTimeout);
      clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
    };
  }, [text, speed, delay]);

  return (
    <span className={`${className} font-mono`}>
      {display}
    </span>
  );
};

export default TextScramble;