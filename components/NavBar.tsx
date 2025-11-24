
import React, { useState, useEffect } from 'react';
import { SectionId } from '../types';
import { Home, FolderGit2, User, Mail, Menu, X, MessageSquare } from 'lucide-react';
import { useSound } from '../context/SoundContext';

const NavBar: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>(SectionId.HOME);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { play } = useSound();

  const navItems = [
    { id: SectionId.HOME, icon: Home, label: 'Home' },
    { id: SectionId.ABOUT, icon: User, label: 'Skills' },
    { id: SectionId.PROJECTS, icon: FolderGit2, label: 'Projects' },
    { id: 'testimonials', icon: MessageSquare, label: 'Logs' },
    { id: SectionId.CONTACT, icon: Mail, label: 'Contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      
      for (const item of navItems) {
        const section = document.getElementById(item.id);
        if (section) {
          const top = section.offsetTop;
          const height = section.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    play('click');
    setActiveSection(id);
    setIsMobileMenuOpen(false);
    
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <>
        {/* Desktop Dock */}
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 hidden md:flex">
            <div className="flex items-center gap-2 px-6 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.3)]">
                {navItems.map((item) => (
                    <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => handleSmoothScroll(e, item.id)}
                        onMouseEnter={() => play('hover')}
                        className={`relative p-3 rounded-full transition-all duration-300 group ${
                            activeSection === item.id 
                            ? 'text-black bg-brand-cyan shadow-[0_0_15px_rgba(20,255,236,0.5)]' 
                            : 'text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                    >
                        <item.icon size={24} />
                        <span className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10">
                            {item.label}
                        </span>
                    </a>
                ))}
            </div>
        </div>

        {/* Mobile Header */}
        <div className="fixed top-0 left-0 w-full p-4 z-50 md:hidden flex justify-between items-center bg-black/50 backdrop-blur-lg border-b border-white/5">
            <span className="text-brand-cyan font-display font-bold text-xl">AUGUST</span>
            <button 
                onClick={() => {
                    setIsMobileMenuOpen(!isMobileMenuOpen);
                    play('click');
                }}
                className="text-white p-2"
            >
                {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
            <div className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8 md:hidden">
                {navItems.map((item) => (
                    <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => handleSmoothScroll(e, item.id)}
                        className={`text-2xl font-display font-bold flex items-center gap-4 ${
                            activeSection === item.id ? 'text-brand-cyan' : 'text-gray-500'
                        }`}
                    >
                        <item.icon /> {item.label}
                    </a>
                ))}
            </div>
        )}
    </>
  );
};

export default NavBar;
