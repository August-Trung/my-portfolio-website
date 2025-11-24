
import React, { createContext, useContext, useState, useEffect } from 'react';
import { playSound as playSynth, resumeAudioContext } from '../utils/audioSynth';

interface SoundContextType {
  isMuted: boolean;
  toggleMute: () => void;
  play: (type: 'hover' | 'click' | 'typing' | 'success' | 'error' | 'godMode' | 'startup' | 'processing') => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('august_sound_muted');
    if (saved) {
      setIsMuted(JSON.parse(saved));
    }

    // Global Interaction Unlocker
    // This listens for the FIRST interaction anywhere on the page to "wake up" the AudioContext
    const unlockAudio = () => {
      resumeAudioContext();
      // Remove listeners once unlocked to save resources
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };

    window.addEventListener('click', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    window.addEventListener('touchstart', unlockAudio);

    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  const toggleMute = () => {
    setIsMuted(prev => {
      const newState = !prev;
      localStorage.setItem('august_sound_muted', JSON.stringify(newState));
      return newState;
    });
  };

  const play = (type: 'hover' | 'click' | 'typing' | 'success' | 'error' | 'godMode' | 'startup' | 'processing') => {
    if (!isMuted) {
      playSynth(type);
    }
  };

  return (
    <SoundContext.Provider value={{ isMuted, toggleMute, play }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (context === undefined) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
};
