
import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Hash, Command, Download, Copy, X, Terminal, RotateCcw } from 'lucide-react';
import { SectionId } from '../types';
import { useSound } from '../context/SoundContext';

interface CommandOption {
  id: string;
  label: string;
  icon: React.ElementType;
  shortcut?: string;
  action: () => void;
  category: 'Navigation' | 'Actions' | 'Social' | 'SUDO (Root)';
}

interface CommandPaletteProps {
    godMode?: boolean;
    onReboot?: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ godMode = false, onReboot }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]); // Array of refs for list items
  const { play } = useSound();

  // Navigation Helper
  const navigateTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false);
      play('success');
    }
  };

  const commands: CommandOption[] = [
    // Navigation
    { id: 'home', label: 'Go to Home', icon: Hash, action: () => navigateTo(SectionId.HOME), category: 'Navigation' },
    { id: 'skills', label: 'Go to Skills / About', icon: Hash, action: () => navigateTo(SectionId.ABOUT), category: 'Navigation' },
    { id: 'projects', label: 'Go to Projects', icon: Hash, action: () => navigateTo(SectionId.PROJECTS), category: 'Navigation' },
    { id: 'logs', label: 'Go to Client Logs', icon: Hash, action: () => navigateTo('testimonials'), category: 'Navigation' },
    { id: 'contact', label: 'Go to Contact', icon: Hash, action: () => navigateTo(SectionId.CONTACT), category: 'Navigation' },
    
    // Actions
    { 
        id: 'cv', 
        label: 'Download CV / Resume', 
        icon: Download, 
        action: () => {
            window.open('#', '_blank'); 
            setIsOpen(false);
            play('success');
        }, 
        category: 'Actions' 
    },
    { 
        id: 'email', 
        label: 'Copy Email Address', 
        icon: Copy, 
        action: () => {
            navigator.clipboard.writeText('contact@augusttrung.com');
            setIsOpen(false);
            play('success');
            // We could trigger a global toast here ideally
        }, 
        category: 'Actions' 
    },
    { 
        id: 'github', 
        label: 'Open GitHub Profile', 
        icon: ArrowRight, 
        action: () => {
            window.open('https://github.com/August-Trung', '_blank');
            setIsOpen(false);
            play('click');
        }, 
        category: 'Social' 
    }
  ];

  // INJECT GOD MODE COMMANDS
  if (godMode) {
      commands.push(
          {
              id: 'sudo_reboot',
              label: 'sudo reboot --force',
              icon: RotateCcw,
              action: () => {
                  setIsOpen(false);
                  play('godMode');
                  if (onReboot) onReboot();
              },
              category: 'SUDO (Root)'
          },
          {
              id: 'sudo_source',
              label: 'sudo download_source_code.zip',
              icon: Terminal,
              action: () => {
                  setIsOpen(false);
                  play('success');
                  // Fake download logic
                  const element = document.createElement('a');
                  const file = new Blob(['Nice try, but the source is in your heart <3\n\n- August'], {type: 'text/plain'});
                  element.href = URL.createObjectURL(file);
                  element.download = "source_code_CLASSIFIED.txt";
                  document.body.appendChild(element);
                  element.click();
              },
              category: 'SUDO (Root)'
          }
      );
  }

  // Filter commands
  const filteredCommands = commands.filter(cmd => 
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  // Toggle Open/Close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => {
            if (!prev) play('click'); // Play sound on open
            return !prev;
        });
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [play]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Scroll active item into view
  useEffect(() => {
    if (itemRefs.current[selectedIndex]) {
        itemRefs.current[selectedIndex]?.scrollIntoView({
            block: 'nearest',
            behavior: 'smooth'
        });
    }
  }, [selectedIndex]);

  // Focus Input on Open
  useEffect(() => {
    if (isOpen) {
        // Disable body scroll
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            inputRef.current?.focus();
        }, 10);
    } else {
        document.body.style.overflow = 'unset';
        setQuery('');
    }
  }, [isOpen]);

  // Handle Menu Navigation
  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => {
            const next = Math.min(prev + 1, filteredCommands.length - 1);
            if (next !== prev) play('hover');
            return next;
        });
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => {
            const next = Math.max(prev - 1, 0);
            if (next !== prev) play('hover');
            return next;
        });
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
            play('click');
            filteredCommands[selectedIndex].action();
        }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Modal */}
      <div className={`w-full max-w-2xl bg-[#0a0a0a] border rounded-xl shadow-[0_0_50px_rgba(20,255,236,0.15)] overflow-hidden relative animate-[fadeIn_0.3s_ease-out] flex flex-col max-h-[60vh] transition-colors duration-500 ${godMode ? 'border-brand-gold/50 shadow-[0_0_50px_rgba(255,215,0,0.3)]' : 'border-brand-cyan/30'}`}>
        
        {/* Header / Input */}
        <div className="flex items-center px-4 py-4 border-b border-white/10">
            <Search className="text-gray-500 mr-3" size={20} />
            <input 
                ref={inputRef}
                type="text" 
                placeholder={godMode ? "ROOT ACCESS SHELL // TYPE COMMAND..." : "Type a command or search..."}
                className={`flex-1 bg-transparent border-none outline-none placeholder-gray-500 font-mono text-lg ${godMode ? 'text-brand-gold' : 'text-white'}`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleMenuKeyDown}
            />
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white">
                <X size={20} />
            </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {filteredCommands.length === 0 ? (
                <div className="py-12 text-center text-gray-500 font-mono text-sm">
                    No matching commands found.
                </div>
            ) : (
                <div className="space-y-1">
                    {filteredCommands.map((cmd, idx) => (
                        <button
                            key={cmd.id}
                            ref={(el) => (itemRefs.current[idx] = el)}
                            onClick={() => {
                                play('click');
                                cmd.action();
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all text-left group ${
                                idx === selectedIndex 
                                ? (godMode ? 'bg-brand-gold/20 text-brand-gold border border-brand-gold/50' : 'bg-brand-cyan/10 text-white border border-brand-cyan/30') 
                                : 'text-gray-400 hover:bg-white/5 border border-transparent'
                            }`}
                            onMouseEnter={() => {
                                if (selectedIndex !== idx) play('hover');
                                setSelectedIndex(idx);
                            }}
                        >
                            <div className={`p-2 rounded ${
                                idx === selectedIndex 
                                ? (godMode ? 'bg-brand-gold text-black' : 'bg-brand-cyan text-black')
                                : 'bg-white/10 text-gray-400'
                            }`}>
                                <cmd.icon size={18} />
                            </div>
                            <div className="flex-1">
                                <div className="font-medium font-display text-sm">{cmd.label}</div>
                                <div className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">{cmd.category}</div>
                            </div>
                            {idx === selectedIndex && (
                                <ArrowRight size={16} className={`${godMode ? 'text-brand-gold' : 'text-brand-cyan'} animate-pulse`} />
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="bg-white/5 px-4 py-2 flex items-center justify-between text-[10px] text-gray-500 font-mono border-t border-white/5">
            <div className="flex gap-3">
                <span className="flex items-center gap-1"><Command size={10} /> Navigate</span>
                <span className="flex items-center gap-1">↵ Select</span>
            </div>
            <span>AUGUST_OS v2.1 {godMode && '[ROOT]' }</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
