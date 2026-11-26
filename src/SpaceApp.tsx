import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ExperienceCanvas } from './three/ExperienceCanvas';
import { CHAPTERS } from './content/chapters';
import { track } from './lib/analytics';
import { useExperienceStore } from './state/store';
import { AnatomyPanel } from './components/AnatomyPanel';
import { ChapterOverlay } from './components/ChapterOverlay';
import { Loader } from './components/Loader';
import { ProgressRail } from './components/ProgressRail';
import { SmileControls } from './components/SmileControls';
import { TopBar } from './components/TopBar';
import { useToothDissectionScroll } from './hooks/useToothDissectionScroll';
import { stopDissectionAnimation } from './three/anatomyController';

gsap.registerPlugin(ScrollTrigger);

export function SpaceApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const lenisRef = useRef<Lenis | null>(null);

  const chapter = useExperienceStore((state) => state.chapter);
  const progress = useExperienceStore((state) => state.scrollProgress);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const experienceMode = useExperienceStore((state) => state.experienceMode);
  const setChapter = useExperienceStore((state) => state.setChapter);
  const setScrollProgress = useExperienceStore((state) => state.setScrollProgress);
  const setExperienceMode = useExperienceStore((state) => state.setExperienceMode);
  const resetAnatomy = useExperienceStore((state) => state.resetAnatomy);
  const resetSmile = useExperienceStore((state) => state.resetSmile);

  // One shared, reversible scroll value drives the chapters 05/06 anatomy model.
  useToothDissectionScroll(experienceMode === 'journey', reducedMotion);

  const scrollToChapter = useCallback(
    (index: number) => {
      const target = sectionRefs.current[index];
      if (!target) return;
      if (lenisRef.current) lenisRef.current.scrollTo(target);
      else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      setChapter(index);
    },
    [reducedMotion, setChapter],
  );

  useEffect(() => {
    let ticker: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      ticker = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
    }

    sectionRefs.current.forEach((element, index) => {
      if (!element) return;
      ScrollTrigger.create({
        trigger: element,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: () => {
          setChapter(index);
          track('chapter_entered', { chapter: index, id: CHAPTERS[index].id });
          if (index === CHAPTERS.length - 1) track('experience_completed');
        },
        onEnterBack: () => {
          setChapter(index);
          track('chapter_entered', { chapter: index, id: CHAPTERS[index].id });
        },
      });
    });

    if (containerRef.current) {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setScrollProgress(self.progress),
      });
    }

    if (!reducedMotion) {
      gsap.utils.toArray<HTMLElement>('.chapter-content').forEach((content) => {
        // These layouts stay visible while their 3D model owns the animation.
        if (
          content.classList.contains('chapter-content-feature') ||
          content.classList.contains('chapter-content-tooth-dissection')
        ) {
          return;
        }
        gsap.fromTo(
          content.children,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: {
              trigger: content,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    }

    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      gsap.killTweensOf('.chapter-content > *');
      if (ticker) gsap.ticker.remove(ticker);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, setChapter, setScrollProgress]);

  useEffect(() => {
    // The Anatomy Lab owns the viewport; scroll is re-enabled on exit.
    if (experienceMode === 'anatomy') lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [experienceMode]);

  const enterAnatomy = useCallback(() => {
    scrollToChapter(2);
    stopDissectionAnimation();
    resetAnatomy();
    setExperienceMode('anatomy');
    track('anatomy_opened');
  }, [resetAnatomy, scrollToChapter, setExperienceMode]);

  const enterSmile = useCallback(() => {
    setExperienceMode('smile');
    track('smile_configurator_opened');
    scrollToChapter(4);
  }, [scrollToChapter, setExperienceMode]);

  const returnToJourney = useCallback(() => {
    stopDissectionAnimation();
    setExperienceMode('journey');
  }, [setExperienceMode]);

  const restart = useCallback(() => {
    stopDissectionAnimation();
    resetAnatomy();
    resetSmile();
    setExperienceMode('journey');
    scrollToChapter(0);
  }, [resetAnatomy, resetSmile, scrollToChapter, setExperienceMode]);

  return (
    <div
      className={`space-app${reducedMotion ? ' reduced-motion' : ''}${experienceMode === 'anatomy' ? ' anatomy-active' : ''}`}
    >
      <div className="canvas-layer" aria-hidden="true">
        <ExperienceCanvas />
      </div>
      <div className="vignette" aria-hidden="true" />

      <Loader />
      <TopBar chapter={chapter} onNavigate={scrollToChapter} />
      <ProgressRail chapter={chapter} progress={progress} onNavigate={scrollToChapter} />

      <main className="chapter-scroll" ref={containerRef}>
        {CHAPTERS.map((item, index) => {
          const isToothDissection = index === 4 || index === 5;
          const isDissectionSummary = index === 5;
          return (
          <section
            key={item.id}
            id={`chapter-${item.id}`}
            className={`chapter-section${isToothDissection ? ' tooth-dissection-section' : ''}${
              isDissectionSummary ? ' dissection-summary-section' : ''
            }`}
            data-tooth-dissection-section={isToothDissection ? '' : undefined}
            data-dissection-summary={isDissectionSummary ? '' : undefined}
            aria-label={item.title}
            ref={(element) => {
              sectionRefs.current[index] = element;
            }}
          >
            <ChapterOverlay
              chapter={item}
              index={index}
              onExploreAnatomy={enterAnatomy}
              onOpenAtelier={enterSmile}
              onRestart={restart}
            />
          </section>
          );
        })}
      </main>

      {experienceMode === 'anatomy' && <AnatomyPanel onClose={returnToJourney} />}
      {experienceMode === 'smile' && <SmileControls onClose={returnToJourney} />}
    </div>
  );
}
