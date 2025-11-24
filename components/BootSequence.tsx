
import React, { useState, useEffect, useRef } from 'react';
import { useSound } from '../context/SoundContext';

interface BootSequenceProps {
  onComplete: () => void;
}

const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
  const [lines, setLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { play } = useSound();

  const bootText = [
    { text: "BIOS DATE 01/15/2077 14:22:51 VER 1.0.9", delay: 100 },
    { text: "CPU: QUANTUM CORE i9-9900K @ 8.50GHz", delay: 200 },
    { text: "DETECTING PRIMARY MASTER ... AUGUST_DRIVE_01", delay: 300 },
    { text: "DETECTING PRIMARY SLAVE  ... NONE", delay: 400 },
    { text: "CHECKING NVRAM .", delay: 100 },
    { text: "CHECKING NVRAM ..", delay: 100 },
    { text: "CHECKING NVRAM ... OK", delay: 200 },
    { text: "LOADING KERNEL MODULES ...", delay: 400 },
    { text: " > MODULE: REACT_DOM [OK]", delay: 100 },
    { text: " > MODULE: THREE_FIBER [OK]", delay: 100 },
    { text: " > MODULE: TAILWIND_CSS [OK]", delay: 100 },
    { text: "INITIALIZING GRAPHICS ENGINE (WEBGL 2.0)...", delay: 500 },
    { text: "ALLOCATING VRAM ... 100%", delay: 200 },
    { text: "ESTABLISHING SECURE UPLINK ...", delay: 600 },
    { text: "CONNECTED: 127.0.0.1:3000", delay: 200 },
    { text: "DECRYPTING PORTFOLIO ASSETS ...", delay: 400 },
    { text: "ACCESS GRANTED.", delay: 800 },
    { text: "WELCOME, USER.", delay: 1000 },
  ];

  useEffect(() => {
    let currentIndex = 0;
    
    // Removed play('startup') to avoid delayed playback issues due to autoplay policy.

    const runBootSequence = async () => {
      while (currentIndex < bootText.length) {
        const item = bootText[currentIndex];
        await new Promise(r => setTimeout(r, item.delay));
        
        setLines(prev => [...prev, item.text]);
        play('processing'); // This will silently fail if audio context is suspended (user hasn't interacted)
        
        // Update progress roughly based on index
        const newProgress = Math.min(100, Math.round(((currentIndex + 1) / bootText.length) * 100));
        setProgress(newProgress);
        
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
        
        currentIndex++;
      }
      
      setIsComplete(true);
      play('success'); // Play success sound when done (might also be silent if no interaction yet)
      setTimeout(onComplete, 800); // Wait a bit after completion before unmounting
    };

    runBootSequence();
  }, [onComplete, play]);

  return (
    <div className={`fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center font-mono text-xs md:text-sm overflow-hidden transition-opacity duration-1000 ${isComplete ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      
      {/* Background Matrix/Noise Effect Overlay */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      
      <div className="w-full max-w-2xl p-8 relative z-10 flex flex-col h-screen md:h-auto md:min-h-[600px]">
        {/* Decorative Header */}
        <div className="flex justify-between border-b border-brand-cyan/30 pb-2 mb-4 text-brand-cyan/50">
           <span>AUGUST_OS // BOOT_LOADER</span>
           <span>MEM: 64TB OK</span>
        </div>

        {/* Main Terminal Window */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-hidden relative"
        >
          {lines.map((line, i) => (
            <div key={i} className="mb-1 text-green-500 font-bold tracking-wider animate-pulse-fast">
               <span className="opacity-50 mr-2">{`[${(i * 0.042).toFixed(3)}]`}</span>
               {line}
            </div>
          ))}
          <div className="w-2 h-4 bg-green-500 animate-pulse mt-1 inline-block"></div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8">
            <div className="flex justify-between text-brand-cyan mb-1">
                <span>SYSTEM LOADING</span>
                <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-900 border border-brand-cyan/30 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-brand-cyan shadow-[0_0_10px_#14ffec]"
                    style={{ width: `${progress}%`, transition: 'width 0.2s ease-out' }}
                ></div>
            </div>
        </div>
      </div>

      {/* Hex Dump Columns (Decorative) */}
      <div className="absolute top-0 left-0 h-full p-4 hidden lg:block text-[10px] text-green-900 font-mono opacity-50 select-none pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
            <div key={i}>{Math.random().toString(16).substr(2, 8).toUpperCase()}  {Math.random().toString(16).substr(2, 8).toUpperCase()}</div>
        ))}
      </div>
       <div className="absolute top-0 right-0 h-full p-4 hidden lg:block text-[10px] text-green-900 font-mono opacity-50 select-none pointer-events-none text-right">
        {Array.from({ length: 30 }).map((_, i) => (
            <div key={i}>{Math.random().toString(16).substr(2, 8).toUpperCase()}  {Math.random().toString(16).substr(2, 8).toUpperCase()}</div>
        ))}
      </div>
    </div>
  );
};

export default BootSequence;
