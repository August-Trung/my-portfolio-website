
import React from 'react';
import { SectionId } from '../types';
import RevealOnScroll from './RevealOnScroll';
import { Cpu, Globe, Database, Palette } from 'lucide-react';
import { useSound } from '../context/SoundContext';

interface SkillsProps {
    godMode?: boolean;
}

interface SkillCategory {
  title: string;
  icon: React.ElementType;
  skills: string[];
  color: string;
}

const categories: SkillCategory[] = [
  {
    title: "Frontend Architecture",
    icon: Globe,
    skills: ["React 19", "Vue.js", "TypeScript", "Tailwind CSS", "Next.js", "Three.js/R3F"],
    color: "text-brand-cyan"
  },
  {
    title: "Backend & Services",
    icon: Database,
    skills: ["Node.js", "Python", "PostgreSQL", "Firebase", "GraphQL", "Docker"],
    color: "text-brand-pink"
  },
  {
    title: "Tools & Creative",
    icon: Palette,
    skills: ["Figma", "Blender", "Git/GitHub", "Vite", "Jest/Vitest", "Adobe Suite"],
    color: "text-purple-400"
  }
];

const Skills: React.FC<SkillsProps> = ({ godMode = false }) => {
  const { play } = useSound();

  const activeColor = godMode ? 'text-brand-gold' : 'text-brand-cyan';
  const accentColor = godMode ? 'text-white' : 'text-brand-pink';
  const hoverBorder = godMode ? 'hover:border-brand-gold/30' : 'hover:border-brand-cyan/30';
  const shadowEffect = godMode ? 'hover:shadow-[0_0_30px_rgba(255,215,0,0.2)]' : 'hover:shadow-[0_0_30px_rgba(20,255,236,0.1)]';

  return (
    <section id={SectionId.ABOUT} className="py-24 relative z-10 bg-black/20 backdrop-blur-sm">
      <div className="container mx-auto px-6">
        <RevealOnScroll>
            <div className="flex flex-col items-center mb-16">
                <h2 className="text-3xl md:text-5xl font-display font-bold text-white text-center flex items-center gap-4">
                    <Cpu className={`${activeColor} animate-pulse`} />
                    <span className="relative">
                        SKILL MATRIX
                        <span className={`absolute -bottom-2 left-0 w-full h-1 ${godMode ? 'bg-brand-gold' : 'bg-brand-cyan'} transform scale-x-0 group-hover:scale-x-100 transition-transform`}></span>
                    </span>
                </h2>
                <p className="text-gray-400 mt-4 font-mono text-sm max-w-xl text-center">
                    CORE SYSTEM CAPABILITIES // TECH STACK OVERVIEW
                </p>
            </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((cat, idx) => (
                <RevealOnScroll key={idx} delay={idx * 150}>
                    <div 
                        className={`bg-gray-900/50 border border-white/5 rounded-xl p-6 ${hoverBorder} transition-all duration-300 group ${shadowEffect} relative overflow-hidden`}
                        onMouseEnter={() => play('hover')}
                    >
                        
                        {/* Decorative Corner */}
                        <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-white/5 to-transparent -mr-8 -mt-8 rounded-full blur-xl ${godMode ? 'group-hover:from-brand-gold/20' : 'group-hover:from-brand-cyan/20'} transition-all`}></div>

                        <div className="flex items-center gap-4 mb-6 border-b border-white/5 pb-4">
                            <div className={`p-3 rounded-lg bg-white/5 ${godMode ? 'text-brand-gold' : cat.color} group-hover:scale-110 transition-transform duration-300`}>
                                <cat.icon size={24} />
                            </div>
                            <h3 className="font-display font-bold text-xl">{cat.title}</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {cat.skills.map((skill, sIdx) => (
                                <div 
                                    key={sIdx} 
                                    className={`relative overflow-hidden bg-black/40 p-2 rounded border border-white/5 ${godMode ? 'hover:border-brand-gold/50' : 'hover:border-brand-pink/50'} transition-colors group/item`}
                                >
                                    <div className={`absolute inset-0 ${godMode ? 'bg-brand-gold/10' : 'bg-brand-pink/10'} transform -translate-x-full group-hover/item:translate-x-0 transition-transform duration-300`}></div>
                                    <div className="relative flex items-center gap-2">
                                        <div className={`w-1 h-1 ${godMode ? 'bg-brand-gold' : 'bg-brand-cyan'} rounded-full`}></div>
                                        <span className="text-sm text-gray-300 font-mono group-hover/item:text-white transition-colors">{skill}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </RevealOnScroll>
            ))}
        </div>

        {/* Floating Stats Strip */}
        <RevealOnScroll delay={600}>
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                {[
                    { label: "YEARS EXP", val: godMode ? "MAX" : "03+" },
                    { label: "PROJECTS", val: godMode ? "∞" : "25+" },
                    { label: "COMMIT RATE", val: godMode ? "100%" : "High" },
                    { label: "CAFFEINE", val: "∞" },
                ].map((stat, i) => (
                    <div 
                        key={i} 
                        className={`bg-white/5 rounded p-4 text-center border-t border-transparent ${godMode ? 'hover:border-brand-gold/50' : 'hover:border-brand-cyan/50'} transition-all`}
                        onMouseEnter={() => play('hover')}
                    >
                        <div className={`text-2xl font-display font-bold ${godMode ? 'text-brand-gold' : 'text-white'} mb-1`}>{stat.val}</div>
                        <div className={`text-xs ${godMode ? 'text-white' : 'text-brand-cyan'} font-mono tracking-widest`}>{stat.label}</div>
                    </div>
                ))}
            </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default Skills;