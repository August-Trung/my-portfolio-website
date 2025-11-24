
import React, { useEffect, useState } from 'react';
import { useSound } from '../context/SoundContext';

interface KonamiHandlerProps {
  onUnlock: () => void;
}

const KonamiHandler: React.FC<KonamiHandlerProps> = ({ onUnlock }) => {
  const [input, setInput] = useState<string[]>([]);
  const { play } = useSound();
  
  const sequence = [
    'ArrowUp', 'ArrowUp',
    'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight',
    'ArrowLeft', 'ArrowRight',
    'b', 'a'
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setInput(prev => {
        const newStack = [...prev, e.key];
        // Keep stack size manageable
        if (newStack.length > sequence.length) {
          newStack.shift();
        }
        return newStack;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const joinInput = input.join('');
    const joinSeq = sequence.join('');
    
    if (joinInput.includes(joinSeq)) {
      play('godMode');
      onUnlock();
      setInput([]); // Reset
    }
  }, [input, onUnlock, play]);

  return null;
};

export default KonamiHandler;
