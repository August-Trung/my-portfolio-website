
import React, { useState, useRef, useEffect } from 'react';
import { X, Minus, Square, Terminal as TerminalIcon, GripHorizontal } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import { playAmbience, stopAmbience } from '../utils/audioSynth';

interface PortableConsoleProps {
  onClose: () => void;
}

const PortableConsole: React.FC<PortableConsoleProps> = ({ onClose }) => {
  const [position, setPosition] = useState({ x: 20, y: window.innerHeight - 300 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([
      "AUGUST_OS PORTABLE CONSOLE v1.0",
      "Type 'help' for available commands."
  ]);
  
  const { play } = useSound();
  const consoleRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Drag Logic
  const handleMouseDown = (e: React.MouseEvent) => {
      setIsDragging(true);
      const rect = consoleRef.current?.getBoundingClientRect();
      if (rect) {
          setDragOffset({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top
          });
      }
  };

  useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          if (isDragging) {
              setPosition({
                  x: e.clientX - dragOffset.x,
                  y: e.clientY - dragOffset.y
              });
          }
      };

      const handleMouseUp = () => {
          setIsDragging(false);
      };

      if (isDragging) {
          window.addEventListener('mousemove', handleMouseMove);
          window.addEventListener('mouseup', handleMouseUp);
      }
      return () => {
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
      };
  }, [isDragging, dragOffset]);

  // Auto Scroll
  useEffect(() => {
      if (bodyRef.current) {
          bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      }
  }, [history]);

  // Command Logic
  const handleCommand = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          play('typing');
          const cmd = input.trim().toLowerCase();
          setHistory(prev => [...prev, `root@august:~$ ${input}`]);
          
          let response = "";
          
          if (cmd === 'help') {
              response = "COMMANDS: clear, date, ambience [rain|server|off], echo [text], exit";
          } else if (cmd === 'clear') {
              setHistory([]);
              setInput('');
              return;
          } else if (cmd === 'date') {
              response = new Date().toLocaleString();
          } else if (cmd.startsWith('echo ')) {
              response = cmd.replace('echo ', '');
          } else if (cmd === 'exit') {
              onClose();
              return;
          } else if (cmd.startsWith('ambience')) {
              const arg = cmd.split(' ')[1];
              if (arg === 'rain') {
                  playAmbience('rain');
                  response = "Ambience set to: HEAVY RAIN";
              } else if (arg === 'server') {
                  playAmbience('server');
                  response = "Ambience set to: SERVER HUM";
              } else if (arg === 'off') {
                  stopAmbience();
                  response = "Ambience disabled.";
              } else {
                  response = "Usage: ambience [rain | server | off]";
              }
          } else if (cmd !== '') {
              response = `Command not found: ${cmd}`;
          }

          if (response) setHistory(prev => [...prev, response]);
          setInput('');
      }
  };

  return (
    <div 
        ref={consoleRef}
        className="fixed z-[9999] w-80 md:w-96 bg-black/90 border border-brand-gold/30 rounded-lg shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col backdrop-blur-md"
        style={{ 
            left: position.x, 
            top: position.y,
            height: isMinimized ? 'auto' : '300px'
        }}
    >
        {/* Header (Drag Handle) */}
        <div 
            className="bg-brand-gold/10 p-2 flex justify-between items-center cursor-move select-none border-b border-brand-gold/20"
            onMouseDown={handleMouseDown}
        >
            <div className="flex items-center gap-2 text-brand-gold font-mono text-xs font-bold">
                <TerminalIcon size={12} />
                CONSOLE
            </div>
            <div className="flex items-center gap-2">
                 <button onClick={() => setIsMinimized(!isMinimized)} className="text-gray-400 hover:text-white"><Minus size={12} /></button>
                 <button onClick={onClose} className="text-gray-400 hover:text-red-500"><X size={12} /></button>
            </div>
        </div>

        {/* Body */}
        {!isMinimized && (
            <div 
                ref={bodyRef}
                className="flex-1 p-2 font-mono text-xs overflow-y-auto text-gray-300 space-y-1 custom-scrollbar"
                onClick={() => inputRef.current?.focus()}
            >
                {history.map((line, i) => (
                    <div key={i} className="break-words">{line}</div>
                ))}
                
                <div className="flex gap-2 text-brand-gold">
                    <span>$</span>
                    <input 
                        ref={inputRef}
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleCommand}
                        className="flex-1 bg-transparent border-none outline-none text-white"
                        autoFocus
                    />
                </div>
            </div>
        )}
    </div>
  );
};

export default PortableConsole;
