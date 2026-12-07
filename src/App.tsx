import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
import { useIsTouchDevice } from './hooks/useIsMobileViewport';
import type { Committee } from './data/committees';

const AuroraDriftGame = lazy(() =>
  import('./components/AuroraDriftGame').then((m) => ({ default: m.AuroraDriftGame }))
);

gsap.registerPlugin(ScrollTrigger);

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
  const lenisRef = useRef<Lenis | null>(null);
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

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: true,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Subtle GSAP ScrollTrigger reveals across page sections on desktop & mobile
    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('main > section:not(#home)');
      sections.forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0.72, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sec,
              start: 'top 88%',
              end: 'top 45%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
      ScrollTrigger.refresh();
    }, mainRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isApplyRoute]);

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
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -96 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
          rootMargin: '-36% 0px -46% 0px',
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
      {isApplyRoute ? (
        <ApplyDossierPage
          preselectedTarget={registrationTarget}
          onBackToHome={navigateToHome}
        />
      ) : (
        <div className="relative min-h-screen bg-[#060608] text-[#F3EFE6]">
          {/* Preloader Curtain */}
          <Preloader />

          {/* Global Space Background with Parallax Scroll + R3F Golden Stars & Bubbles */}
          <SpaceParallaxBackground />

          {/* Global Cursor-Following Golden Background Spotlight (Desktop only) */}
          {!isMobile && <BackgroundSpotlight />}

          {/* Floating Pill Navbar with 1px Scroll Progress Indicator */}
          <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

          {/* Main Content */}
          <main ref={mainRef} className="relative z-10 pt-20 sm:pt-24">
            <HeroSection
              onRegisterClick={handleRegisterClick}
              onPlayGameClick={() => scrollToSection('game')}
              onExploreAbout={() => scrollToSection('about')}
            />

            {/* Announcement Strip */}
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
                className="group flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#C9A84C]/30 bg-[#0B0B10]/92 px-5 py-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.6)] transition-colors duration-200 hover:border-[#C9A84C]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:flex-row sm:px-6"
              >
                <div className="flex flex-wrap items-center justify-center gap-3 text-center sm:justify-start sm:text-left">
                  <span className="inline-block -rotate-3 border-2 border-[#8E2A1E] bg-[#8E2A1E]/15 px-2.5 py-0.5 font-typewriter text-[10px] font-bold tracking-[0.2em] uppercase text-[#D85648] shadow-[inset_0_0_0_1px_rgba(142,42,30,0.28)]">
                    OPEN
                  </span>
                  <span className="font-sans text-sm font-medium text-[#F3EFE6] sm:text-base">
                    Delegate applications are now open.
                  </span>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 font-typewriter text-xs font-semibold tracking-[0.12em] uppercase text-[#C9A84C] transition-colors group-hover:text-[#E6D399]">
                  <span>Open your file</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>

            <AboutSection />

            <CommitteesSection onRegisterCommittee={handleRegisterCommittee} />

            <ExperienceSection />

            <div ref={gameSentinelRef}>
              {shouldLoadGame ? (
                <Suspense
                  fallback={
                    <section
                      id="game"
                      className="relative z-10 mx-auto flex min-h-[420px] w-full max-w-6xl items-center justify-center px-4 py-12 text-[11px] tracking-[0.22em] uppercase text-[#C9A84C]/80 sm:px-6 lg:px-8 lg:py-20"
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
                  className="relative z-10 mx-auto flex min-h-[420px] w-full max-w-6xl items-center justify-center px-4 py-12 text-[11px] tracking-[0.22em] uppercase text-[#9A958C] sm:px-6 lg:px-8 lg:py-20"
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
