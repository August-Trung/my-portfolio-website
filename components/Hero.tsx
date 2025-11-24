
import React, { useState, useEffect } from 'react';
import { SectionId } from '../types';
import { ArrowRight, Github, Linkedin, Facebook } from 'lucide-react';
import RevealOnScroll from './RevealOnScroll';
import TextScramble from './TextScramble';

interface HeroProps {
    godMode?: boolean;
}

const Hero: React.FC<HeroProps> = ({ godMode = false }) => {
  const [textIndex, setTextIndex] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const roles = ["Frontend Developer", "UI/UX Enthusiast", "Creative Coder"];
  
  useEffect(() => {
    // Increased interval to 5000ms (5 seconds) to give user time to read
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % roles.length);
    }, 5000);

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      clearInterval(interval);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [roles.length]);

  const handleScrollToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById('projects');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const primaryColor = godMode ? 'text-brand-gold' : 'text-brand-cyan';
  const gradientClass = godMode ? 'from-brand-gold to-white' : 'from-brand-cyan to-brand-pink';
  const buttonBorder = godMode ? 'border-brand-gold bg-brand-gold/10 text-brand-gold hover:bg-brand-gold' : 'border-brand-cyan bg-brand-cyan/10 text-brand-cyan hover:bg-brand-cyan';
  const buttonFill = godMode ? 'bg-brand-gold' : 'bg-brand-cyan';

  return (
    <section id={SectionId.HOME} className="min-h-screen flex items-center relative overflow-hidden pt-20">
      {/* Background Glows with Enhanced Parallax */}
      <div 
        className={`absolute top-1/4 left-1/4 w-96 h-96 ${godMode ? 'bg-brand-gold/20' : 'bg-brand-pink/20'} rounded-full blur-[120px] -z-10 animate-pulse-fast will-change-transform pointer-events-none`}
        style={{ transform: `translateY(${scrollY * 0.5}px)` }}
      ></div>
      <div 
        className={`absolute bottom-1/4 right-1/4 w-96 h-96 ${godMode ? 'bg-brand-gold/20' : 'bg-brand-cyan/20'} rounded-full blur-[120px] -z-10 animate-pulse-fast delay-700 will-change-transform pointer-events-none`}
        style={{ transform: `translateY(${scrollY * 0.3}px) translateX(${scrollY * -0.1}px)` }}
      ></div>

      <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Text Content */}
        <div className="space-y-8 z-10">
            <RevealOnScroll delay={100}>
                <div className="space-y-2">
                    <h4 className={`${primaryColor} font-mono text-lg tracking-widest flex items-center gap-2`}>
                        <span className={`w-2 h-2 ${godMode ? 'bg-brand-gold' : 'bg-brand-cyan'} rounded-full animate-pulse`}></span>
                        <TextScramble text={godMode ? "SYSTEM OVERRIDE DETECTED" : "HELLO WORLD, I AM"} speed={50} />
                    </h4>
                    <h1 className="text-5xl md:text-7xl font-display font-bold text-white leading-tight">
                        August <span className={`text-transparent bg-clip-text bg-gradient-to-r ${gradientClass} glitch-wrapper`} data-text="Trung">Trung</span>
                    </h1>
                    <p className="text-gray-400 font-mono text-xl pt-2 h-8 flex items-center">
                        &lt; <span className="text-white mx-2">
                            {/* Reduced speed slightly to 30ms so it resolves faster within the 5s window */}
                            <TextScramble text={roles[textIndex]} key={textIndex} speed={30} />
                        </span> /&gt;
                    </p>
                </div>
            </RevealOnScroll>
            
            <RevealOnScroll delay={300}>
                <p className={`text-gray-300 text-lg max-w-lg leading-relaxed border-l-4 ${godMode ? 'border-brand-gold' : 'border-brand-pink'} pl-6 bg-white/5 py-4 rounded-r-lg backdrop-blur-sm`}>
                    A passionate developer crafting immersive web experiences. I blend futuristic design with robust engineering to build the next generation of the web.
                </p>
            </RevealOnScroll>

            <RevealOnScroll delay={500}>
                <div className="flex gap-4 items-center">
                    <a 
                        href="#projects" 
                        onClick={handleScrollToProjects}
                        className={`group relative px-8 py-3 font-bold font-display uppercase tracking-wider border transition-all duration-300 overflow-hidden hover:text-black ${buttonBorder}`}
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            Explore Work <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                        <div className={`absolute inset-0 ${buttonFill} transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out z-0`}></div>
                    </a>
                    
                    <div className="flex gap-4 ml-4">
                        {[
                            { icon: Github, href: "https://github.com/August-Trung" },
                            { icon: Linkedin, href: "https://www.linkedin.com/in/nminhtrung/" },
                            { icon: Facebook, href: "https://www.facebook.com/augusttrung1823/" },
                        ].map((Item, idx) => (
                            <a 
                                key={idx}
                                href={Item.href} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className={`p-2 text-gray-400 rounded-full transition-all duration-300 transform hover:scale-110 border border-transparent ${godMode ? 'hover:text-brand-gold hover:border-brand-gold/50' : 'hover:text-brand-pink hover:border-brand-pink/50'} hover:bg-white/5`}
                            >
                                <Item.icon size={20} />
                            </a>
                        ))}
                    </div>
                </div>
            </RevealOnScroll>
            
            {/* Keyboard Hint */}
            <RevealOnScroll delay={700}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/10 text-xs text-gray-500 font-mono">
                    <span>Press</span>
                    <kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-600 text-gray-300">Ctrl</kbd>
                    <span>+</span>
                    <kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-600 text-gray-300">K</kbd>
                    <span>for command palette</span>
                </div>
            </RevealOnScroll>
        </div>

        {/* Visual Element (Holographic Card) */}
        <div className="relative group perspective-1000 hidden lg:block">
            <RevealOnScroll delay={600}>
                <div className="relative w-[400px] h-[500px] mx-auto transform transition-transform duration-500 hover:rotate-y-12 hover:rotate-x-12 preserve-3d">
                    {/* Back Decoration */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${godMode ? 'from-brand-gold to-white' : 'from-brand-cyan to-brand-pink'} rounded-2xl transform translate-x-4 translate-y-4 -z-10 opacity-50 blur-lg group-hover:blur-xl transition-all`}></div>
                    
                    {/* Main Card */}
                    <div className="absolute inset-0 bg-gray-900/90 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                        <div className="h-full w-full relative">
                            {/* Grid Overlay */}
                            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                            <div className={`absolute inset-0 bg-[linear-gradient(${godMode ? 'rgba(255,215,0,0.1)' : 'rgba(20,255,236,0.1)'}_1px,transparent_1px),linear-gradient(90deg,${godMode ? 'rgba(255,215,0,0.1)' : 'rgba(20,255,236,0.1)'}_1px,transparent_1px)] bg-[size:20px_20px]`}></div>
                            
                            <div className="relative z-10 flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
                                <div className={`w-48 h-48 rounded-full border-4 ${godMode ? 'border-brand-gold/30' : 'border-brand-cyan/30'} p-2 relative`}>
                                    <div className={`absolute inset-0 rounded-full border-2 ${godMode ? 'border-t-brand-gold border-b-white' : 'border-t-brand-pink border-b-brand-cyan'} border-r-transparent border-l-transparent animate-spin-slow`}></div>
                                    <img 
                                        src="https://picsum.photos/400/400" 
                                        alt="August Trung" 
                                        className="w-full h-full rounded-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                                    />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-display font-bold text-white">NGUYEN MINH TRUNG</h2>
                                    <p className={`${primaryColor} font-mono text-sm mt-2`}>{godMode ? 'ID: ADMIN_ROOT_01' : 'ID: AUGUST_817'}</p>
                                    <div className="mt-6 grid grid-cols-3 gap-2">
                                        {['REACT', 'VUE', 'THREE.JS'].map(tech => (
                                            <span key={tech} className="text-[10px] border border-white/20 px-2 py-1 rounded bg-white/5 text-gray-300">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </RevealOnScroll>
        </div>
      </div>
    </section>
  );
};

export default Hero;