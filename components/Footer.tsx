
import React, { useState, useEffect } from 'react';
import { Github, Linkedin, Facebook, Mail, ArrowUp, Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../context/SoundContext';

const Footer: React.FC = () => {
  const [time, setTime] = useState<string>('');
  const { isMuted, toggleMute, play } = useSound();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().split('T')[1].split('.')[0] + ' UTC');
    };
    const interval = setInterval(updateTime, 1000);
    updateTime();
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    play('click');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#020202] pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2 space-y-4">
            <h3 className="text-2xl font-display font-bold text-white tracking-wider">
              AUGUST <span className="text-brand-cyan">TRUNG</span>
            </h3>
            <p className="text-gray-400 max-w-sm text-sm leading-relaxed">
              Building digital experiences that merge art, code, and futuristic design. 
              Available for freelance projects and full-time opportunities.
            </p>
            <div className="flex gap-4 pt-2">
                {[
                    { icon: Github, href: "https://github.com/August-Trung" },
                    { icon: Linkedin, href: "https://www.linkedin.com/in/nminhtrung/" },
                    { icon: Facebook, href: "https://www.facebook.com/augusttrung1823/" },
                    { icon: Mail, href: "mailto:contact@augusttrung.com" }
                ].map((item, i) => (
                    <a 
                        key={i}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        onMouseEnter={() => play('hover')}
                        onClick={() => play('click')}
                        className="w-10 h-10 rounded bg-white/5 flex items-center justify-center text-gray-400 hover:bg-brand-cyan hover:text-black transition-all duration-300"
                    >
                        <item.icon size={18} />
                    </a>
                ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-mono text-brand-pink text-sm font-bold">NAVIGATION</h4>
            <ul className="space-y-2 text-sm text-gray-400">
                {['Home', 'Skills', 'Projects', 'Contact'].map(link => (
                    <li key={link}>
                        <a 
                            href={`#${link.toLowerCase()}`} 
                            onMouseEnter={() => play('hover')}
                            onClick={() => play('click')}
                            className="hover:text-brand-cyan transition-colors"
                        >
                            / {link}
                        </a>
                    </li>
                ))}
            </ul>
          </div>

          {/* System Info */}
          <div className="space-y-4">
            <h4 className="font-mono text-brand-pink text-sm font-bold">SYSTEM STATUS</h4>
            <div className="space-y-3 font-mono text-xs text-gray-500">
                <div className="flex justify-between border-b border-white/5 pb-2">
                    <span>SERVER TIME:</span>
                    <span className="text-brand-cyan">{time}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                    <span>AUDIO SYSTEM:</span>
                    <button 
                        onClick={toggleMute}
                        className={`flex items-center gap-2 uppercase hover:text-brand-cyan transition-colors ${isMuted ? 'text-gray-500' : 'text-green-400'}`}
                    >
                        {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                        {isMuted ? 'MUTED' : 'ACTIVE'}
                    </button>
                </div>
                <div className="flex justify-between items-center">
                    <span>AVAILABILITY:</span>
                    <span className="flex items-center gap-2 text-green-400">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        OPEN
                    </span>
                </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-600 text-xs font-mono">
                © {new Date().getFullYear()} August Trung. All systems operational.
            </p>
            
            <button 
                onClick={scrollToTop}
                className="group flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-brand-cyan transition-colors uppercase tracking-widest"
            >
                Return to Top
                <div className="p-2 border border-white/10 rounded group-hover:border-brand-cyan transition-colors">
                    <ArrowUp size={14} />
                </div>
            </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
