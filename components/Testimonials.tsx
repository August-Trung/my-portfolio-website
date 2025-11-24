import React from 'react';
import { SectionId } from '../types';
import RevealOnScroll from './RevealOnScroll';
import { MessageSquare, Star, Radio, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "CTO @ TechFlow",
    content: "August's ability to translate complex design concepts into performant WebGL code is unmatched. The 3D visualization dashboard he built increased our user engagement by 400%.",
    signal: 5,
    date: "2023-11-15"
  },
  {
    id: 2,
    name: "Marcus Neo",
    role: "Founder @ CyberSpace",
    content: "A true digital architect. The e-commerce platform delivered was not just a website, but an immersive experience. His code is clean, modular, and future-proof.",
    signal: 5,
    date: "2023-09-22"
  },
  {
    id: 3,
    name: "Elena V.",
    role: "Product Lead @ Nexus",
    content: "Working with August was seamless. He brings a rare combination of artistic vision and engineering rigour. The AI interface he developed is now our flagship product.",
    signal: 5,
    date: "2024-01-10"
  }
];

const Testimonials: React.FC = () => {
  return (
    <section id="testimonials" className="py-24 relative z-10">
      <div className="container mx-auto px-6">
        <RevealOnScroll>
            <div className="flex flex-col items-center mb-16">
                <div className="flex items-center gap-2 text-brand-pink mb-2">
                    <Radio className="animate-pulse" size={16} />
                    <span className="font-mono text-sm tracking-widest">INCOMING TRANSMISSIONS</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-bold text-white text-center">
                    Client <span className="text-brand-cyan">Logs</span>
                </h2>
            </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((item, idx) => (
                <RevealOnScroll key={item.id} delay={idx * 200}>
                    <div className="bg-gray-900/40 backdrop-blur-sm border border-white/10 p-8 rounded-2xl relative group hover:border-brand-cyan/30 transition-all duration-300">
                        {/* Decorative Quote Icon */}
                        <div className="absolute -top-4 -left-2 bg-black p-2 rounded-full border border-white/10 group-hover:border-brand-cyan/50 transition-colors">
                            <Quote size={20} className="text-brand-cyan" />
                        </div>

                        {/* Signal Strength (Stars) */}
                        <div className="flex gap-1 mb-6 justify-end">
                            {[...Array(5)].map((_, i) => (
                                <Star 
                                    key={i} 
                                    size={12} 
                                    fill={i < item.signal ? "#14ffec" : "none"} 
                                    className={i < item.signal ? "text-brand-cyan" : "text-gray-700"} 
                                />
                            ))}
                        </div>

                        <p className="text-gray-300 italic mb-6 leading-relaxed relative z-10">
                            "{item.content}"
                        </p>

                        <div className="flex items-center gap-4 pt-6 border-t border-white/5">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-cyan to-brand-pink p-[1px]">
                                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center font-bold text-white">
                                    {item.name.charAt(0)}
                                </div>
                            </div>
                            <div>
                                <h4 className="text-white font-bold font-display">{item.name}</h4>
                                <p className="text-xs text-brand-pink font-mono">{item.role}</p>
                            </div>
                            <div className="ml-auto text-[10px] text-gray-600 font-mono">
                                {item.date}
                            </div>
                        </div>

                        {/* Hover Glow */}
                        <div className="absolute inset-0 bg-brand-cyan/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
                    </div>
                </RevealOnScroll>
            ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;