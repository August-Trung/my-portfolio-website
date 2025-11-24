
import React, { useRef, useState } from 'react';
import { Project } from '../types';
import { Box, Image as ImageIcon, Maximize2 } from 'lucide-react';
import ThreeViewer from './ThreeViewer';
import { useSound } from '../context/SoundContext';

interface ProjectCardProps {
  project: Project;
  onClick: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const { play } = useSound();
  
  // Toggle State
  const [show3D, setShow3D] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateXValue = ((y - centerY) / centerY) * -10; // Max rotation deg
    const rotateYValue = ((x - centerX) / centerX) * 10;

    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div 
        className="perspective-1000 h-full"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => {
            play('click');
            onClick(project);
        }}
        onMouseEnter={() => play('hover')}
    >
        <div 
            ref={cardRef}
            className="relative h-full bg-gray-900 border border-white/10 rounded-xl overflow-hidden shadow-xl transition-transform duration-100 ease-out group hover:border-brand-cyan/50 hover:shadow-[0_0_30px_rgba(20,255,236,0.15)] cursor-pointer"
            style={{
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                transformStyle: 'preserve-3d',
            }}
        >
            {/* Image/3D Area */}
            <div className="relative h-48 overflow-hidden bg-black/50 border-b border-white/5">
                {project.has3DModel ? (
                    <div className="absolute top-2 right-2 z-20 flex gap-2">
                         <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                play('click');
                                setShow3D(!show3D);
                            }}
                            className={`p-1.5 rounded-full backdrop-blur-md border transition-all ${show3D ? 'bg-brand-cyan text-black border-brand-cyan' : 'bg-black/50 text-white border-white/20 hover:bg-white/10'}`}
                            title={show3D ? "View Image" : "View 3D Model"}
                         >
                            {show3D ? <ImageIcon size={14} /> : <Box size={14} />}
                         </button>
                    </div>
                ) : null}

                {show3D && project.has3DModel ? (
                    <div className="w-full h-full">
                        <ThreeViewer type={project.modelType} />
                    </div>
                ) : (
                    <>
                        <div className="absolute inset-0 bg-brand-cyan/10 opacity-0 group-hover:opacity-20 transition-opacity z-10"></div>
                        <img 
                            src={project.image} 
                            alt={project.title} 
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                        />
                    </>
                )}
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <span className="text-xs font-mono text-brand-pink mb-1 block">{project.category}</span>
                        <h3 className="text-xl font-display font-bold text-white group-hover:text-brand-cyan transition-colors">{project.title}</h3>
                    </div>
                    <Maximize2 size={16} className="text-gray-500 group-hover:text-white transition-colors" />
                </div>
                
                <p className="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-3">
                    {project.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mt-auto">
                    {project.tech.slice(0, 3).map((t, i) => (
                        <span key={i} className="text-[10px] px-2 py-1 bg-white/5 rounded border border-white/5 text-gray-400 group-hover:border-white/20 transition-colors">
                            {t}
                        </span>
                    ))}
                    {project.tech.length > 3 && (
                        <span className="text-[10px] px-2 py-1 text-gray-500">+{project.tech.length - 3}</span>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default ProjectCard;
