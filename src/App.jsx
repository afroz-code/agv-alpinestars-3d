import { useCallback, useEffect, useState } from 'react';
import { useFramePreloader } from './hooks/useFramePreloader';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import ScrollShowcase from './components/ScrollShowcase';
import SpecsComparison from './components/SpecsComparison';
import Footer from './components/Footer';
import ExploreModal from './components/ExploreModal';
import BackToTopButton from './components/BackToTopButton';
import { soundEngine } from './utils/soundEngine';

const STAGE_TARGETS = [0.0, 0.365, 0.63, 0.87];

export default function App() {
  const { framesRef, loadedCount, progress, isReady } = useFramePreloader();
  const [activeHelmet, setActiveHelmet] = useState('agv');
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Lock body scroll while preloading frames or when the Explore modal is open
  useEffect(() => {
    if (!isReady || isExploreOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isReady, isExploreOpen]);

  const handleSelectHelmet = useCallback((helmetId) => {
    setActiveHelmet((prev) => {
      if (prev !== helmetId) {
        soundEngine.playToggleClick(helmetId);
      }
      return helmetId;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleReassemble = useCallback(() => {
    soundEngine.playResetWhoosh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openExplore = useCallback(() => {
    setIsExploreOpen(true);
  }, []);

  const closeExplore = useCallback(() => {
    setIsExploreOpen(false);
  }, []);

  // Keyboard shortcuts: 1 (AGV), 2 (Alpinestars), ArrowDown/ArrowUp (step stages while in showcase)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isExploreOpen || !isReady) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === '1') {
        handleSelectHelmet('agv');
        return;
      }

      if (event.key === '2') {
        handleSelectHelmet('alpinestars');
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const showcase = document.getElementById('showcase');
        if (!showcase) return;
        const maxScroll = Math.max(1, showcase.offsetHeight - window.innerHeight);
        const currentProgress = Math.max(0, (window.scrollY - showcase.offsetTop) / maxScroll);

        // Only step between disassembly chapters while the user is inside the showcase region
        if (window.scrollY > showcase.offsetTop + maxScroll + 80) return;

        event.preventDefault();
        if (event.key === 'ArrowDown') {
          const next = STAGE_TARGETS.find((t) => t > currentProgress + 0.06);
          if (typeof next === 'number') {
            window.scrollTo({ top: showcase.offsetTop + maxScroll * next, behavior: 'smooth' });
          } else {
            scrollToSection('specs');
          }
        } else {
          const prev = [...STAGE_TARGETS].reverse().find((t) => t < currentProgress - 0.06);
          const dest = typeof prev === 'number' ? prev : 0;
          window.scrollTo({ top: showcase.offsetTop + maxScroll * dest, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExploreOpen, isReady, handleSelectHelmet, scrollToSection]);

  return (
    <div className={`app-shell theme-${activeHelmet}`}>
      <Preloader progress={progress} loadedCount={loadedCount} isReady={isReady} />

      <div className={`page-content ${isReady ? 'is-revealed' : ''}`}>
        <Navbar
          activeHelmet={activeHelmet}
          onSelectHelmet={handleSelectHelmet}
          onNavigate={scrollToSection}
          onOpenExplore={openExplore}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />

        <main>
          <ScrollShowcase
            framesRef={framesRef}
            isReady={isReady}
            activeHelmet={activeHelmet}
            onSelectHelmet={handleSelectHelmet}
          />

          <SpecsComparison
            activeHelmet={activeHelmet}
            onSelectHelmet={handleSelectHelmet}
            onOpenExplore={openExplore}
          />
        </main>

        <Footer />
      </div>

      <BackToTopButton onReassemble={handleReassemble} activeHelmet={activeHelmet} />

      <ExploreModal
        isOpen={isExploreOpen}
        onClose={closeExplore}
        activeHelmet={activeHelmet}
      />
    </div>
  );
}
