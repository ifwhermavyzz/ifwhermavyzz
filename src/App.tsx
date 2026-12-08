import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { Preloader } from './components/Preloader';
import { BackgroundSpotlight } from './components/BackgroundSpotlight';
import { SpaceParallaxBackground } from './components/SpaceParallaxBackground';
import { Navbar, NavSectionId } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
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
  const [registrationTarget, setRegistrationTarget] = useState<RegistrationTarget | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const gameSentinelRef = useRef<HTMLDivElement | null>(null);

  const isApplyRoute = pathname === '/apply';

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76);
    window.scrollTo({ top, behavior: 'smooth' });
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
      {/* Keep Drone cached & strictly paused when on /apply */}
      <Suspense fallback={null}>
        <AuroraReconDrone paused={isApplyRoute} />
      </Suspense>

      {isApplyRoute ? (
        <ApplyDossierPage
          preselectedTarget={registrationTarget}
          onBackToHome={navigateToHome}
        />
      ) : (
        <div className="relative min-h-screen bg-[#080604] text-[#F4E9D2]">
          {/* Preloader Curtain */}
          <Preloader />

          {/* Deep Black #080604 Backdrop + Soft Golden-Brown Glows + Star Constellation */}
          <SpaceParallaxBackground />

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
            />

            {/* Borderless Open Announcement Strip */}
            <div
              role="region"
              aria-label="Delegate applications announcement"
              className="relative z-10 mx-auto w-full max-w-4xl px-4 pb-6 sm:px-6 lg:px-8"
            >
              <a
                href="/apply"
                onClick={(e) => {
                  e.preventDefault();
                  handleRegisterClick();
                }}
                className="group flex flex-col items-center justify-between gap-3 px-4 py-3 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:flex-row sm:px-6"
                style={{
                  background:
                    'radial-gradient(ellipse 75% 100% at 50% 50%, rgba(120, 82, 34, 0.11), transparent 72%)',
                }}
              >
                <div className="flex flex-wrap items-center justify-center gap-3 text-center sm:justify-start sm:text-left">
                  <span className="inline-block -rotate-3 font-typewriter text-[11px] font-bold tracking-[0.22em] uppercase text-[#D85648]">
                    OPEN
                  </span>
                  <span className="font-sans text-sm font-medium text-[#F4E9D2] sm:text-base">
                    Delegate applications are now open.
                  </span>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 font-typewriter text-xs font-semibold tracking-[0.12em] uppercase text-[#C9A84C] transition-colors group-hover:text-[#F4E9D2]">
                  <span>Open your file</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>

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

          {/* Floating Mini AI Assistant (hidden on /apply; compact round icon on mobile) */}
          <MiniAiAssistant />

          {/* Desktop Custom Glowing Cursor */}
          <CustomGlowingCursor />
        </div>
      )}
    </MotionConfig>
  );
}
