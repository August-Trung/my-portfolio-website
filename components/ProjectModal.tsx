
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Project } from '../types';
import { X, Github, ExternalLink, Calendar, Code, Layers } from 'lucide-react';
import ThreeViewer from './ThreeViewer';
import { useSound } from '../context/SoundContext';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [isMounting, setIsMounting] = useState(true);
  const { play } = useSound();

  useEffect(() => {
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    play('click'); // Play sound on open
    
    // Trigger animation
    requestAnimationFrame(() => setIsMounting(false));

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [play]);

  const handleClose = () => {
    play('click');
    setIsMounting(true); // Animate out
    setTimeout(onClose, 300); // Wait for animation
  };

  const content = (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 transition-opacity duration-300 ${isMounting ? 'opacity-0' : 'opacity-100'}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={handleClose}
      />

      {/* Modal Container */}
      <div className={`relative w-full max-w-6xl h-[90vh] bg-gray-900/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row transform transition-transform duration-300 ${isMounting ? 'scale-95 translate-y-4' : 'scale-100 translate-y-0'}`}>
        
        {/* Close Button */}
        <button 
          onClick={handleClose}
          onMouseEnter={() => play('hover')}
          className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-red-500/20 text-white rounded-full transition-colors border border-white/10 group"
        >
          <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>

        {/* Left Side: Visuals */}
        <div className="w-full md:w-1/2 bg-black/40 flex flex-col h-1/2 md:h-full border-b md:border-b-0 md:border-r border-white/10">
          {/* Main Viewer */}
          <div className="flex-1 relative overflow-hidden group">
            {project.has3DModel && !activeImage ? (
               <div className="w-full h-full relative">
                 <ThreeViewer type={project.modelType} />
                 <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded text-xs text-brand-cyan border border-brand-cyan/20">
                    Interactive 3D View
                 </div>
               </div>
            ) : (
               <img 
                 src={activeImage || project.image} 
                 alt={project.title} 
                 className="w-full h-full object-cover"
               />
            )}
          </div>

          {/* Gallery Strip */}
          <div className="h-24 bg-black/60 p-4 flex gap-3 overflow-x-auto custom-scrollbar border-t border-white/5">
             <button
               onClick={() => {
                   play('click');
                   setActiveImage(null);
               }}
               onMouseEnter={() => play('hover')}
               className={`relative min-w-[80px] rounded-lg overflow-hidden border-2 transition-all ${!activeImage ? 'border-brand-cyan' : 'border-transparent opacity-60 hover:opacity-100'}`}
             >
                {project.has3DModel ? (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                        <span className="text-xs font-bold text-brand-cyan">3D</span>
                    </div>
                ) : (
                    <img src={project.image} alt="Main" className="w-full h-full object-cover" />
                )}
             </button>

             {project.gallery?.map((img, idx) => (
               <button
                 key={idx}
                 onClick={() => {
                     play('click');
                     setActiveImage(img);
                 }}
                 onMouseEnter={() => play('hover')}
                 className={`relative min-w-[80px] rounded-lg overflow-hidden border-2 transition-all ${activeImage === img ? 'border-brand-cyan' : 'border-transparent opacity-60 hover:opacity-100'}`}
               >
                 <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
               </button>
             ))}
          </div>
        </div>

        {/* Right Side: Info */}
        <div className="w-full md:w-1/2 p-8 overflow-y-auto custom-scrollbar">
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 rounded-full bg-brand-pink/10 text-brand-pink text-xs font-bold border border-brand-pink/20">
                        {project.category}
                    </span>
                    <span className="text-gray-500 text-xs font-mono">ID: #{project.id.toString().padStart(3, '0')}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">{project.title}</h2>
                <div className="flex gap-4">
                    <a 
                        href={project.github} 
                        target="_blank" 
                        rel="noreferrer" 
                        onMouseEnter={() => play('hover')}
                        onClick={() => play('click')}
                        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                        <Github size={18} /> <span className="text-sm">Source Code</span>
                    </a>
                    <a 
                        href={project.link} 
                        target="_blank" 
                        rel="noreferrer" 
                        onMouseEnter={() => play('hover')}
                        onClick={() => play('click')}
                        className="flex items-center gap-2 text-gray-400 hover:text-brand-cyan transition-colors"
                    >
                        <ExternalLink size={18} /> <span className="text-sm">Live Demo</span>
                    </a>
                </div>
            </div>

            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-display font-bold text-white mb-2 flex items-center gap-2">
                        <Layers size={18} className="text-brand-cyan" /> Overview
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                        {project.detailedDescription || project.description}
                    </p>
                </div>

                <div>
                    <h3 className="text-lg font-display font-bold text-white mb-3 flex items-center gap-2">
                        <Code size={18} className="text-brand-cyan" /> Tech Stack
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {project.tech.map((t, i) => (
                            <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-sm text-gray-300 hover:border-brand-cyan/50 hover:text-brand-cyan transition-colors cursor-default" onMouseEnter={() => play('hover')}>
                                {t}
                            </span>
                        ))}
                    </div>
                </div>

                {project.gallery && (
                    <div className="pt-6 border-t border-white/10">
                        <p className="text-xs text-gray-500 italic">
                            * Use the gallery strip on the left (or top on mobile) to view project screenshots.
                        </p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};

export default ProjectModal;
