import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useExperienceStore } from '../state/store';
import { dissectionScroll } from '../three/tooth-dissection-controller';

gsap.registerPlugin(ScrollTrigger);

/** Drives the reversible dissection in chapter 05; chapter 06 holds the finished view. */
export function useToothDissectionScroll(active: boolean, refreshKey?: unknown): void {
  useEffect(() => {
    if (!active) {
      dissectionScroll.progress = 0;
      dissectionScroll.active = false;
      return;
    }

    // Only chapter 05 drives the timeline; chapter 06 holds the finished view.
    const sections = gsap.utils.toArray<HTMLElement>(
      '[data-tooth-dissection-section]:not([data-dissection-summary])',
    );
    const section = sections[0];
    if (!section) return;

    const applyProgress = (progress: number) => {
      const value = Math.max(0, Math.min(1, progress));
      dissectionScroll.progress = value;
      dissectionScroll.active = true;
      useExperienceStore.getState().setDissectionProgress(value);
    };

    const trigger = ScrollTrigger.create({
      trigger: section,
      endTrigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => applyProgress(self.progress),
      onLeaveBack: () => applyProgress(0),
      onLeave: () => applyProgress(1),
      onRefresh: (self) => applyProgress(self.progress),
    });

    ScrollTrigger.refresh();

    return () => {
      trigger.kill();
      dissectionScroll.progress = 0;
      dissectionScroll.active = false;
    };
  }, [active, refreshKey]);
}
