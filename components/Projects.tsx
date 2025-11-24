
import React, { useState, useMemo } from 'react';
import ProjectCard from './ProjectCard';
import { SectionId, Project } from '../types';
import RevealOnScroll from './RevealOnScroll';
import ProjectModal from './ProjectModal';
import { Filter, ChevronDown, Layers, Lock } from 'lucide-react';

interface ProjectsProps {
    godMode?: boolean;
}

const projects: Project[] = [
  {
    id: 1,
    title: "Neon Nexus Dashboard",
    category: "Web App",
    description: "A futuristic data visualization dashboard built with React and D3.js. Features real-time websocket data, customizable widgets, and a glassmorphism UI design system.",
    detailedDescription: "Neon Nexus is a high-performance analytics platform designed for monitoring distributed systems. It leverages WebSockets for real-time data ingestion and D3.js for complex, interactive visualizations. The UI features a custom glassmorphism design system implemented with Tailwind CSS, ensuring a sleek, modern aesthetic. The application is fully responsive and supports PWA capabilities for mobile monitoring.",
    image: "https://picsum.photos/600/400?random=1",
    gallery: [
        "https://picsum.photos/800/600?random=11",
        "https://picsum.photos/800/600?random=12",
        "https://picsum.photos/800/600?random=13"
    ],
    tech: ["React", "TypeScript", "Tailwind", "D3.js"],
    link: "#",
    github: "#",
    has3DModel: true,
    modelType: 'icosahedron'
  },
  {
    id: 2,
    title: "Cyber Commerce",
    category: "E-Commerce",
    description: "A headless e-commerce platform using Shopify storefront API. Implemented 3D product previews using Three.js and seamless page transitions.",
    detailedDescription: "Redefining the online shopping experience, Cyber Commerce is a headless storefront built on Next.js. It integrates deeply with the Shopify Storefront API to provide lightning-fast page loads and dynamic content. Key features include 3D product interactions powered by Three.js, allowing users to rotate and zoom in on items, and a seamless checkout process integrated with Stripe. The architecture is deployed on Vercel Edge Networks for global low-latency access.",
    image: "https://picsum.photos/600/400?random=2",
    gallery: [
        "https://picsum.photos/800/600?random=21",
        "https://picsum.photos/800/600?random=22",
        "https://picsum.photos/800/600?random=23"
    ],
    tech: ["Next.js", "Three.js", "Shopify API", "Stripe"],
    link: "#",
    github: "#",
    has3DModel: true,
    modelType: 'torus'
  },
  {
    id: 3,
    title: "AI Chat Interface",
    category: "AI Integration",
    description: "An intelligent chat interface connecting to LLMs. Features streaming responses, code syntax highlighting, and a dark-mode first aesthetic.",
    detailedDescription: "This project showcases a sophisticated interface for interacting with Large Language Models. Built with Vue.js, it supports streaming responses for a natural conversation flow. It includes a custom Markdown renderer with syntax highlighting for code blocks, message history persistence, and various 'personas' that users can switch between. The backend uses Node.js and Socket.io to manage real-time communication and context management.",
    image: "https://picsum.photos/600/400?random=3",
    gallery: [
        "https://picsum.photos/800/600?random=31",
        "https://picsum.photos/800/600?random=32",
    ],
    tech: ["Vue.js", "Node.js", "OpenAI API", "Socket.io"],
    link: "#",
    github: "#",
    has3DModel: false
  },
  {
    id: 4,
    title: "Holo UI Kit",
    category: "Design System",
    description: "A comprehensive React component library focusing on holographic and glassmorphism aesthetics. Fully accessible and themeable.",
    detailedDescription: "Holo UI Kit is an opinionated design system for creating futuristic interfaces. It uses CSS variables and Tailwind plugins to generate dynamic glass effects, neon glows, and 3D transforms. The library includes over 50 pre-built components ranging from complex data grids to simple buttons, all supporting keyboard navigation and screen readers.",
    image: "https://picsum.photos/600/400?random=4",
    tech: ["React", "Storybook", "Rollup", "CSS Modules"],
    link: "#",
    github: "#",
    has3DModel: true,
    modelType: 'cube'
  },
  {
    id: 5,
    title: "Quantum Finance",
    category: "Web App",
    description: "Decentralized finance dashboard tracking crypto assets across multiple chains with predictive AI analytics.",
    detailedDescription: "Quantum Finance aggregates data from Ethereum, BSC, and Solana blockchains to provide a unified view of a user's portfolio. It features a predictive analytics engine powered by TensorFlow.js that runs client-side to forecast trends. The UI is built for speed and density, handling thousands of real-time updates per second without lag.",
    image: "https://picsum.photos/600/400?random=5",
    tech: ["Svelte", "Ethers.js", "TensorFlow.js", "WebGL"],
    link: "#",
    github: "#",
    has3DModel: false
  },
  {
    id: 6,
    title: "Neural Art Gen",
    category: "AI Integration",
    description: "A generative art platform that creates unique textures and backgrounds based on user mood and music input.",
    detailedDescription: "Neural Art Gen combines the Web Audio API with stable diffusion models to generate visual art that reacts to music. Users can upload a track, and the system analyzes the BPM and frequency spectrum to modulate the generation parameters of the AI model. The result is a synchronized audio-visual experience rendered in real-time.",
    image: "https://picsum.photos/600/400?random=6",
    tech: ["React", "Web Audio API", "Python Flask", "WebGL"],
    link: "#",
    github: "#",
    has3DModel: true,
    modelType: 'sphere'
  }
];

const secretProject: Project = {
    id: 999,
    title: "PROJECT OMEGA",
    category: "CLASSIFIED",
    description: "Sentient AI Core developed for autonomous system management. Access restricted to Level 5 clearance.",
    detailedDescription: "PROJECT OMEGA is an experimental AGI (Artificial General Intelligence) prototype. Utilizing quantum computing algorithms, it simulates human-like reasoning and creative problem-solving. This project is currently contained within a secure sandbox environment and is not available for public interaction. YOU SHOULD NOT BE SEEING THIS.",
    image: "https://picsum.photos/600/400?grayscale", 
    tech: ["Quantum", "Neural Networks", "Bio-Digital", "Rust"],
    link: "#",
    github: "#",
    has3DModel: true,
    modelType: 'icosahedron'
};

const Projects: React.FC<ProjectsProps> = ({ godMode = false }) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [visibleCount, setVisibleCount] = useState<number>(3);

  // Combine projects
  const allProjects = useMemo(() => {
    return godMode ? [secretProject, ...projects] : projects;
  }, [godMode]);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = ["All", ...new Set(allProjects.map(p => p.category))];
    return cats;
  }, [allProjects]);

  // Filter projects
  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return allProjects;
    return allProjects.filter(p => p.category === activeCategory);
  }, [activeCategory, allProjects]);

  // Handle Category Change
  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setVisibleCount(3); // Reset visible count on filter change
  };

  // Handle Load More
  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 3);
  };

  const primaryColor = godMode ? 'text-brand-gold' : 'text-brand-cyan';
  const secondaryColor = godMode ? 'text-white' : 'text-brand-pink';
  const buttonActive = godMode 
    ? 'bg-brand-gold/10 text-brand-gold border-brand-gold shadow-[0_0_15px_rgba(255,215,0,0.3)]' 
    : 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan shadow-[0_0_15px_rgba(20,255,236,0.3)]';

  return (
    <section id={SectionId.PROJECTS} className="py-24 relative z-10">
      <div className="container mx-auto px-6">
        <RevealOnScroll>
            <div className="flex flex-col items-center mb-12">
                <span className={`${secondaryColor} font-mono tracking-widest text-sm mb-2`}>PORTFOLIO</span>
                <h2 className="text-4xl md:text-5xl font-display font-bold text-white text-center">
                    Featured <span className={primaryColor}>Deployments</span>
                </h2>
                <div className={`w-24 h-1 bg-gradient-to-r ${godMode ? 'from-white to-brand-gold' : 'from-brand-pink to-brand-cyan'} mt-6`}></div>
            </div>
        </RevealOnScroll>

        {/* Filter Bar */}
        <RevealOnScroll delay={100}>
            <div className="flex flex-wrap justify-center gap-4 mb-12">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => handleCategoryChange(cat)}
                        className={`px-6 py-2 rounded-full font-mono text-xs md:text-sm border transition-all duration-300 relative overflow-hidden group ${
                            activeCategory === cat
                            ? buttonActive
                            : `bg-white/5 text-gray-400 border-white/10 ${godMode ? 'hover:border-brand-gold hover:text-white' : 'hover:border-brand-pink hover:text-white'}`
                        }`}
                    >
                        <span className="relative z-10 flex items-center gap-2">
                             {cat === 'All' && <Layers size={14} />}
                             {cat === 'CLASSIFIED' && <Lock size={14} className="text-red-500" />}
                             {cat.toUpperCase()}
                        </span>
                        {/* Hover Fill Effect */}
                        <div className={`absolute inset-0 ${godMode ? 'bg-brand-gold/20' : 'bg-brand-cyan/20'} transform origin-left transition-transform duration-300 ${activeCategory === cat ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></div>
                    </button>
                ))}
            </div>
        </RevealOnScroll>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 min-h-[500px]">
          {filteredProjects.slice(0, visibleCount).map((project, index) => (
            <RevealOnScroll key={project.id} delay={index * 100}>
                <div className={project.id === 999 ? "border-2 border-brand-gold rounded-xl shadow-[0_0_30px_rgba(255,215,0,0.3)] overflow-hidden h-full" : "h-full"}>
                    <ProjectCard 
                        project={project} 
                        onClick={(p) => setSelectedProject(p)} 
                    />
                </div>
            </RevealOnScroll>
          ))}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
             <div className="text-center py-20 text-gray-500 font-mono">
                 // ERROR: No projects found in this sector.
             </div>
        )}

        {/* Load More Button */}
        {visibleCount < filteredProjects.length && (
            <div className="mt-16 text-center">
                <button 
                    onClick={handleLoadMore}
                    className={`group relative inline-flex items-center justify-center px-8 py-3 font-bold text-white transition-all duration-200 bg-gray-900 font-display border border-white/20 ${godMode ? 'hover:border-brand-gold hover:shadow-[0_0_20px_rgba(255,215,0,0.4)]' : 'hover:border-brand-pink hover:shadow-[0_0_20px_rgba(255,0,128,0.4)]'} overflow-hidden rounded`}
                >
                    <span className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-gray-700"></span>
                    <span className="relative flex items-center gap-3">
                        INITIALIZE_ARCHIVE <ChevronDown className="animate-bounce" size={18} />
                    </span>
                </button>
                <div className="mt-2 text-xs text-gray-600 font-mono">
                    Showing {Math.min(visibleCount, filteredProjects.length)} of {filteredProjects.length} entries
                </div>
            </div>
        )}
      </div>

      {/* Modal Portal */}
      {selectedProject && (
          <ProjectModal 
            project={selectedProject} 
            onClose={() => setSelectedProject(null)} 
          />
      )}
    </section>
  );
};

export default Projects;