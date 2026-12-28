import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'motion/react';
import { Preloader } from './components/Preloader';
import { BackgroundSpotlight } from './components/BackgroundSpotlight';
import { SpaceParallaxBackground } from './components/SpaceParallaxBackground';
import { Navbar, NavSectionId } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SaveTheDateSection } from './components/SaveTheDateSection';
import { DroneLiveSection } from './components/DroneLiveSection';
import { AboutSection } from './components/AboutSection';
import { CommitteesSection } from './components/CommitteesSection';
import { ExperienceSection } from './components/ExperienceSection';
import {
  ApplyDossierPage,
  RegistrationTarget,
} from './components/ApplyDossierPage';
import { RegistrationTeaserSection } from './components/RegistrationTeaserSection';
import { RegistrationSection } from './components/RegistrationSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { MiniAiAssistant } from './components/MiniAiAssistant';
import { CustomGlowingCursor } from './components/CustomGlowingCursor';
import { AuroraEasterEggOverlay } from './components/AuroraEasterEggOverlay';
import { WatchDialScrollProgress } from './components/WatchDialScrollProgress';
import { Marquee3D } from './components/aceternity/Marquee3D';
import { useIsTouchDevice } from './hooks/useIsMobileViewport';
import type { Committee } from './data/committees';

const AuroraDriftGame = lazy(() =>
  import('./components/AuroraDriftGame').then((m) => ({ default: m.AuroraDriftGame }))
);

const AuroraReconDrone = lazy(() =>
  import('./components/three/AuroraReconDrone').then((m) => ({
    default: m.AuroraReconDrone,
  }))
);

function normalizePath(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App() {
  const isMobile = useIsTouchDevice();
  const [pathname, setPathname] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [shouldLoadGame, setShouldLoadGame] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [registrationTarget, setRegistrationTarget] = useState<RegistrationTarget | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const gameSentinelRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const isApplyRoute = pathname === '/apply';

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Initialize Lenis smooth scrolling on home page (syncTouch: false, respects prefers-reduced-motion)
  useEffect(() => {
    if (isApplyRoute) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lenis = new Lenis({
      smoothWheel: !mq.matches,
      syncTouch: false,
      lerp: mq.matches ? 1 : 0.088,
      wheelMultiplier: 0.95,
      autoToggle: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const onRaf = (time: number) => {
      if (!document.hidden) {
        lenis.raf(time);
      }
      rafId = window.requestAnimationFrame(onRaf);
    };
    rafId = window.requestAnimationFrame(onRaf);

    const onMotionChange = () => {
      lenis.options.smoothWheel = !mq.matches;
      lenis.options.lerp = mq.matches ? 1 : 0.088;
    };
    mq.addEventListener('change', onMotionChange);

    return () => {
      mq.removeEventListener('change', onMotionChange);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isApplyRoute]);

  const navigateToApply = useCallback((target: RegistrationTarget | null = null) => {
    setRegistrationTarget(target);
    if (normalizePath(window.location.pathname) !== '/apply') {
      window.history.pushState(null, '', '/apply');
      setPathname('/apply');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToHome = useCallback(() => {
    if (normalizePath(window.location.pathname) !== '/') {
      window.history.pushState(null, '', '/');
      setPathname('/');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (isApplyRoute) return;
    const el = gameSentinelRef.current;
    if (!el || shouldLoadGame) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadGame(true);
          observer.disconnect();
        }
      },
      { rootMargin: '380px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isApplyRoute, shouldLoadGame]);

  const scrollToSection = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    if (id === 'game') setShouldLoadGame(true);
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(el, { offset: -76, duration: 1.05 });
    } else {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76);
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  const scrollToCommittee = useCallback((committeeId: Committee['id']) => {
    setActiveSection('committees');
    const el =
      document.getElementById(`committee-${committeeId}`) ||
      document.getElementById('committees');
    if (!el) return;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(el, { offset: -76, duration: 1.15 });
    } else {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76);
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (isApplyRoute) return;
    const sectionIds: NavSectionId[] = [
      'home',
      'about',
      'committees',
      'experience',
      'game',
      'delegate-registration',
      'contact',
    ];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        {
          rootMargin: '-34% 0px -46% 0px',
          threshold: 0.01,
        }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, [isApplyRoute]);

  const handleRegisterClick = useCallback(() => {
    navigateToApply(null);
  }, [navigateToApply]);

  const handleRegisterCommittee = useCallback(
    (committeeId: Committee['id']) => {
      const nonce = Date.now();
      if (committeeId === 'CBI') {
        navigateToApply({ tab: 'double', nonce });
      } else if (committeeId === 'IPL') {
        navigateToApply({ tab: 'triple', nonce });
      } else if (committeeId === 'IPC') {
        navigateToApply({ tab: 'single', committee: 'IPC - Journalism', nonce });
      } else {
        navigateToApply({ tab: 'single', committee: committeeId, nonce });
      }
    },
    [navigateToApply]
  );

  return (
    <MotionConfig reducedMotion="user">
      <AuroraEasterEggOverlay />
      {/* Defer 3D Drone mount until intro handoff begins; keep strictly paused on /apply */}
      {introReady && (
        <Suspense fallback={null}>
          <AuroraReconDrone paused={isApplyRoute} />
        </Suspense>
      )}

      {isApplyRoute ? (
        <ApplyDossierPage
          preselectedTarget={registrationTarget}
          onBackToHome={navigateToHome}
        />
      ) : (
        <div className="relative min-h-screen bg-black text-[#F4E9D2]">
          {/* Preloader Curtain */}
          <Preloader onRevealStart={() => setIntroReady(true)} />

          {/* Pure Black Backdrop + Continuous Lower-Section Twinkling Stars */}
          <SpaceParallaxBackground paused={isApplyRoute || !introReady} />

          {/* Global Cursor-Following Subtle Gold Spotlight (Desktop only) */}
          {!isMobile && <BackgroundSpotlight />}

          {/* Minimal Borderless Top Header & Full-Screen Overlay Menu */}
          <Navbar
            activeSection={activeSection}
            onNavigate={scrollToSection}
            onOpenApply={handleRegisterClick}
          />

          {/* Main Content */}
          <main ref={mainRef} className="relative z-10">
            <HeroSection
              onRegisterClick={handleRegisterClick}
              onPlayGameClick={() => scrollToSection('game')}
              onExploreAbout={() => scrollToSection('about')}
              onSelectCommittee={scrollToCommittee}
              paused={isApplyRoute || !introReady}
              introReady={introReady}
            />

            {/* Slim Save the Date Strip */}
            <SaveTheDateSection />

            {/* Drone Hover Stage & Illuminated "Delegate Applications are LIVE" Light */}
            <DroneLiveSection onOpenApply={handleRegisterClick} />

            <AboutSection />

            <Marquee3D text="AURORA SUMMIT 1.0 • SIX CHAMBERS • ONE CONSTELLATION" />

            <CommitteesSection onRegisterCommittee={handleRegisterCommittee} />

            <Marquee3D text="BEYOND THE GAVEL • DIPLOMACY IN MOTION" />

            <ExperienceSection />

            <div ref={gameSentinelRef}>
              {shouldLoadGame ? (
                <Suspense
                  fallback={
                    <section
                      id="game"
                      className="relative z-10 mx-auto flex min-h-[420px] w-full max-w-5xl items-center justify-center px-4 py-12 text-[11px] tracking-[0.22em] uppercase text-[#C9A84C]/80 sm:px-6 lg:px-8 lg:py-20"
                    >
                      Loading Aurora Ascent
                    </section>
                  }
                >
                  <AuroraDriftGame />
                </Suspense>
              ) : (
                <section
                  id="game"
                  className="relative z-10 mx-auto flex min-h-[420px] w-full max-w-5xl items-center justify-center px-4 py-12 text-[11px] tracking-[0.22em] uppercase text-[#B6A38C] sm:px-6 lg:px-8 lg:py-20"
                >
                  Aurora Ascent · Scroll to Launch
                </section>
              )}
            </div>

            <RegistrationTeaserSection onOpenFile={handleRegisterClick} />

            <RegistrationSection />

            <ContactSection />
          </main>

          <Footer onNavigate={scrollToSection} />

          {/* Watch-Dial Scroll Progress Chronometer (bottom-left opposite Mini Aura AI) */}
          {introReady && (
            <WatchDialScrollProgress onScrollTop={() => scrollToSection('home')} />
          )}

          {/* Floating Mini AI Assistant (hidden on /apply; compact round icon on mobile) */}
          <MiniAiAssistant />

          {/* Desktop Custom Glowing Cursor */}
          <CustomGlowingCursor />
        </div>
      )}
    </MotionConfig>
  );
}
