
import React, { useState, useEffect } from 'react';
import ParticleBackground from './components/ParticleBackground';
import MatrixRain from './components/MatrixRain';
import NavBar from './components/NavBar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import ContactTerminal from './components/ContactTerminal';
import CustomCursor from './components/CustomCursor';
import BootSequence from './components/BootSequence';
import Skills from './components/Skills';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';
import CustomContextMenu from './components/CustomContextMenu';
import CommandPalette from './components/CommandPalette';
import { SoundProvider } from './context/SoundContext';
import KonamiHandler from './components/KonamiHandler';
import DebugHUD from './components/DebugHUD';
import PortableConsole from './components/PortableConsole';
import RoamingRobot from './components/RoamingRobot';
import { useSound } from './context/SoundContext';
import { stopAmbience } from './utils/audioSynth';

const AppContent: React.FC = () => {
  const [showBoot, setShowBoot] = useState(true);
  const [godMode, setGodMode] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [showPortableConsole, setShowPortableConsole] = useState(false);
  const { play } = useSound();

  // CHECK SESSION STORAGE ON MOUNT
  useEffect(() => {
    const sessionGodMode = sessionStorage.getItem('august_god_mode');
    if (sessionGodMode === 'true') {
        setGodMode(true);
    }
  }, []);

  // UPDATE CSS VARIABLE FOR TIME SCALE
  useEffect(() => {
      document.documentElement.style.setProperty('--time-scale', timeScale.toString());
  }, [timeScale]);

  const handleBootComplete = () => {
    setShowBoot(false);
    window.scrollTo(0, 0);
  };

  const handleReboot = () => {
    setShowBoot(true);
    stopAmbience(); 
  };

  const handleUnlockGodMode = () => {
      setGodMode(true);
      sessionStorage.setItem('august_god_mode', 'true');
  };

  const handleLogoutGodMode = () => {
      setGodMode(false);
      setTimeScale(1);
      setShowPortableConsole(false);
      stopAmbience();
      sessionStorage.removeItem('august_god_mode');
      play('click');
      window.location.reload();
  };

  return (
    <div className={`relative min-h-screen text-white selection:bg-brand-pink selection:text-white overflow-x-hidden ${godMode ? 'god-mode' : ''}`}>
      <CustomContextMenu />
      <CommandPalette godMode={godMode} onReboot={handleReboot} />
      <KonamiHandler onUnlock={handleUnlockGodMode} />

      {/* God Mode Notification Banner */}
      {godMode && (
          <>
            <div 
                onClick={handleLogoutGodMode}
                className="fixed top-0 left-0 w-full bg-brand-gold text-black text-center text-[10px] md:text-xs font-bold font-mono py-1 z-[100] animate-pulse uppercase tracking-[0.2em] cursor-pointer hover:bg-white transition-colors"
                title="Click to Logout of God Mode"
            >
                ⚠ ROOT ACCESS GRANTED // GOD MODE ACTIVE (CLICK TO DISCONNECT) ⚠
            </div>
            {/* Debug HUD */}
            <DebugHUD 
                onClose={handleLogoutGodMode} 
                timeScale={timeScale}
                onTimeScaleChange={setTimeScale}
                toggleConsole={() => setShowPortableConsole(!showPortableConsole)}
                isConsoleOpen={showPortableConsole}
            />
            {/* Level 5: Portable Console */}
            {showPortableConsole && (
                <PortableConsole onClose={() => setShowPortableConsole(false)} />
            )}
          </>
      )}
      
      {/* CRT Overlay for God Mode */}
      {godMode && <div className="crt-overlay"></div>}

      {showBoot && <BootSequence onComplete={handleBootComplete} />}
      
      {!showBoot && (
        <div className="animate-[fadeIn_1s_ease-out]">
            <CustomCursor godMode={godMode} />
            
            {godMode ? (
                <MatrixRain timeScale={timeScale} />
            ) : (
                <ParticleBackground godMode={godMode} />
            )}

            <NavBar />
            
            {/* NEW: 3D ROAMING ROBOT (Replaces AICompanion) */}
            <RoamingRobot godMode={godMode} />

            <main className="relative z-10">
                <Hero godMode={godMode} />
                <div className="h-24 bg-gradient-to-b from-transparent to-brand-dark/80"></div>
                <Skills godMode={godMode} />
                <div className="h-24 bg-gradient-to-b from-brand-dark/80 to-transparent"></div>
                <Projects godMode={godMode} />
                <div className="h-24 bg-gradient-to-b from-transparent to-brand-dark/80"></div>
                <Testimonials />
                <ContactTerminal godMode={godMode} />
            </main>

            <Footer />
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <SoundProvider>
      <AppContent />
    </SoundProvider>
  );
};

export default App;
