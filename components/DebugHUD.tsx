
import React, { useState, useEffect } from 'react';
import { Activity, Layers, Crosshair, X, Edit, Zap, Trash2, Gauge, CloudRain, Server, VolumeX, Terminal as TerminalIcon } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import { playAmbience, stopAmbience } from '../utils/audioSynth';

interface DebugHUDProps {
    onClose: () => void;
    timeScale: number;
    onTimeScaleChange: (val: number) => void;
    toggleConsole: () => void;
    isConsoleOpen: boolean;
}

const DebugHUD: React.FC<DebugHUDProps> = ({ onClose, timeScale, onTimeScaleChange, toggleConsole, isConsoleOpen }) => {
    const [fps, setFps] = useState(0);
    const [memory, setMemory] = useState<any>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [activeTab, setActiveTab] = useState<'monitor' | 'tools'>('monitor');
    
    // Tools State
    const [xrayEnabled, setXrayEnabled] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [vaporizeMode, setVaporizeMode] = useState(false);
    
    const { play } = useSound();

    // FPS Counter
    useEffect(() => {
        let frameCount = 0;
        let lastTime = performance.now();
        let animationFrameId: number;

        const updateStats = () => {
            const now = performance.now();
            frameCount++;

            if (now - lastTime >= 1000) {
                setFps(Math.round((frameCount * 1000) / (now - lastTime)));
                frameCount = 0;
                lastTime = now;

                // Memory (Chrome only)
                if ((performance as any).memory) {
                    setMemory((performance as any).memory);
                }
            }
            animationFrameId = requestAnimationFrame(updateStats);
        };

        updateStats();
        return () => cancelAnimationFrame(animationFrameId);
    }, []);

    // Mouse Tracker
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // LEVEL 1: X-Ray Toggle
    useEffect(() => {
        if (xrayEnabled) {
            document.body.classList.add('xray-mode');
        } else {
            document.body.classList.remove('xray-mode');
        }
        return () => document.body.classList.remove('xray-mode');
    }, [xrayEnabled]);

    // LEVEL 3: Edit Mode (CMS)
    useEffect(() => {
        if (editMode) {
            document.designMode = 'on';
            document.body.classList.add('edit-mode');
        } else {
            document.designMode = 'off';
            document.body.classList.remove('edit-mode');
        }
        return () => {
            document.designMode = 'off';
            document.body.classList.remove('edit-mode');
        };
    }, [editMode]);

    // LEVEL 4: Vaporize Mode
    useEffect(() => {
        const handleVaporize = (e: MouseEvent) => {
            if (!vaporizeMode) return;
            
            // Don't vaporize the HUD itself
            const target = e.target as HTMLElement;
            if (target.closest('#debug-hud')) return;

            e.preventDefault();
            e.stopPropagation();
            
            play('error'); // Sound effect
            target.style.transition = 'all 0.2s';
            target.style.transform = 'scale(0) rotate(180deg)';
            target.style.opacity = '0';
            
            setTimeout(() => {
                target.remove();
            }, 200);
        };

        if (vaporizeMode) {
            document.body.classList.add('vaporize-mode');
            window.addEventListener('click', handleVaporize, true);
        } else {
            document.body.classList.remove('vaporize-mode');
            window.removeEventListener('click', handleVaporize, true);
        }

        return () => {
             document.body.classList.remove('vaporize-mode');
             window.removeEventListener('click', handleVaporize, true);
        };
    }, [vaporizeMode, play]);

    // LEVEL 4: Gravity Unleashed
    const triggerGravity = () => {
        play('godMode');
        const elements = document.querySelectorAll('p, h1, h2, h3, h4, img, button, a, span, .border');
        
        elements.forEach((el) => {
            const element = el as HTMLElement;
            // Ignore the HUD
            if (element.closest('#debug-hud')) return;

            const rect = element.getBoundingClientRect();
            // Only affect visible elements
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                 element.style.transition = `transform ${Math.random() * 2 + 1}s cubic-bezier(0.5, 0, 1, 1), opacity 3s`;
                 element.style.transform = `translateY(${window.innerHeight + 500}px) rotate(${Math.random() * 360}deg)`;
                 element.style.pointerEvents = 'none';
            }
        });
    };

    return (
        <div id="debug-hud" className="fixed top-24 right-6 z-[9995] font-mono text-[10px] w-64 select-none animate-[fadeIn_0.5s_ease-out]">
            <div className="bg-black/90 border border-brand-gold/50 rounded-lg backdrop-blur-md shadow-[0_0_20px_rgba(255,215,0,0.1)] overflow-hidden">
                {/* Header */}
                <div className="bg-brand-gold/20 px-3 py-1 border-b border-brand-gold/30 flex justify-between items-center text-brand-gold font-bold">
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setActiveTab('monitor')}
                            className={`px-2 py-0.5 rounded ${activeTab === 'monitor' ? 'bg-brand-gold text-black' : 'hover:bg-brand-gold/20'}`}
                        >
                            MONITOR
                        </button>
                        <button 
                            onClick={() => setActiveTab('tools')}
                            className={`px-2 py-0.5 rounded ${activeTab === 'tools' ? 'bg-brand-gold text-black' : 'hover:bg-brand-gold/20'}`}
                        >
                            TOOLS
                        </button>
                    </div>
                    <button onClick={onClose} className="hover:text-white transition-colors"><X size={12} /></button>
                </div>

                {/* Content */}
                <div className="p-3 space-y-3 text-brand-gold/80">
                    
                    {activeTab === 'monitor' && (
                        <>
                            <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                <span className="flex items-center gap-2"><Activity size={10} /> FRAME_RATE:</span>
                                <span className={fps < 30 ? 'text-red-500' : 'text-green-400'}>{fps} FPS</span>
                            </div>
                            
                            {memory && (
                                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                    <span className="flex items-center gap-2"><Layers size={10} /> MEMORY:</span>
                                    <span>{Math.round(memory.usedJSHeapSize / 1024 / 1024)}MB</span>
                                </div>
                            )}

                            <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                <span className="flex items-center gap-2"><Crosshair size={10} /> POINTER:</span>
                                <span>{mousePos.x}, {mousePos.y}</span>
                            </div>

                            <div className="pt-1">
                                <span className="flex items-center gap-2 mb-1"><Gauge size={10} /> TIME_SCALE ({timeScale.toFixed(1)}x)</span>
                                <input 
                                    type="range" 
                                    min="0.1" 
                                    max="5" 
                                    step="0.1" 
                                    value={timeScale} 
                                    onChange={(e) => onTimeScaleChange(parseFloat(e.target.value))}
                                    className="w-full accent-brand-gold h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                            
                             {/* AMBIENCE CONTROL */}
                            <div className="pt-2 border-t border-white/10">
                                <div className="text-[9px] mb-2 font-bold opacity-70">AMBIENCE CONTROL</div>
                                <div className="flex gap-1">
                                    <button 
                                        onClick={() => playAmbience('rain')}
                                        className="flex-1 bg-brand-gold/10 hover:bg-brand-gold/30 p-1.5 rounded flex justify-center border border-brand-gold/20"
                                        title="Rain Noise"
                                    >
                                        <CloudRain size={12} />
                                    </button>
                                    <button 
                                        onClick={() => playAmbience('server')}
                                        className="flex-1 bg-brand-gold/10 hover:bg-brand-gold/30 p-1.5 rounded flex justify-center border border-brand-gold/20"
                                        title="Server Hum"
                                    >
                                        <Server size={12} />
                                    </button>
                                    <button 
                                        onClick={() => stopAmbience()}
                                        className="flex-1 bg-red-900/30 hover:bg-red-900/50 p-1.5 rounded flex justify-center border border-red-500/20 text-red-400"
                                        title="Silence"
                                    >
                                        <VolumeX size={12} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'tools' && (
                        <div className="space-y-2">
                            {/* Toggle Portable Console */}
                            <button 
                                onClick={toggleConsole}
                                className={`w-full flex items-center justify-between p-2 rounded border transition-all ${isConsoleOpen ? 'bg-brand-gold text-black border-brand-gold' : 'border-brand-gold/30 hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2"><TerminalIcon size={12} /> PORTABLE CONSOLE</span>
                                <div className={`w-2 h-2 rounded-full ${isConsoleOpen ? 'bg-black' : 'bg-gray-600'}`}></div>
                            </button>

                            {/* Level 1 Toggle */}
                            <button 
                                onClick={() => {
                                    play('click');
                                    setXrayEnabled(!xrayEnabled);
                                }}
                                className={`w-full flex items-center justify-between p-2 rounded border transition-all ${xrayEnabled ? 'bg-brand-gold text-black border-brand-gold' : 'border-brand-gold/30 hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2"><Layers size={12} /> X-RAY VISION</span>
                                <div className={`w-2 h-2 rounded-full ${xrayEnabled ? 'bg-black' : 'bg-gray-600'}`}></div>
                            </button>

                            {/* Level 3 Toggle */}
                            <button 
                                onClick={() => {
                                    play('click');
                                    setEditMode(!editMode);
                                }}
                                className={`w-full flex items-center justify-between p-2 rounded border transition-all ${editMode ? 'bg-brand-gold text-black border-brand-gold' : 'border-brand-gold/30 hover:bg-white/5'}`}
                            >
                                <span className="flex items-center gap-2"><Edit size={12} /> LIVE EDITOR</span>
                                <div className={`w-2 h-2 rounded-full ${editMode ? 'bg-black' : 'bg-gray-600'}`}></div>
                            </button>

                            {/* Level 4 Toggle */}
                            <button 
                                onClick={() => {
                                    play('click');
                                    setVaporizeMode(!vaporizeMode);
                                }}
                                className={`w-full flex items-center justify-between p-2 rounded border transition-all ${vaporizeMode ? 'bg-red-500 text-white border-red-500' : 'border-red-500/30 text-red-400 hover:bg-red-900/20'}`}
                            >
                                <span className="flex items-center gap-2"><Trash2 size={12} /> VAPORIZE MODE</span>
                                <div className={`w-2 h-2 rounded-full ${vaporizeMode ? 'bg-white' : 'bg-red-900'}`}></div>
                            </button>

                             {/* Level 4 Action */}
                             <button 
                                onClick={() => {
                                    triggerGravity();
                                }}
                                className="w-full flex items-center justify-center gap-2 p-2 rounded border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold mt-4"
                            >
                                <Zap size={12} /> GRAVITY UNLEASHED
                            </button>
                        </div>
                    )}
                    
                    <div className="text-[9px] text-gray-500 mt-2 text-center pt-2 border-t border-brand-gold/10">
                        SESSION_ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DebugHUD;
