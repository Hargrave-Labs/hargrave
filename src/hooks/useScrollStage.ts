import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

/**
 * The index of the `[data-stage]` element inside `root` that is crossing a line across the screen.
 * `line` is an IntersectionObserver rootMargin that shrinks the viewport to that line, such as
 * '-58% 0px -42% 0px' for a line 58% of the way down. Starts at 0, and works scrolling both ways.
 */
export function useScrollStage(root: RefObject<HTMLElement | null>, line: string) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const parts = root.current?.querySelectorAll<HTMLElement>('[data-stage]');
    if (!parts?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setStage(Number((entry.target as HTMLElement).dataset.stage));
        }
      },
      { rootMargin: line }
    );
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, [root, line]);

  return stage;
}

/**
 * The scale that fits a picture drawn at `width` pixels into `frame`'s width, measured before the
 * first paint and on every resize. A picture drawn at one size and scaled keeps its type and spacing
 * in proportion, so nothing spills out of its frame at any width. Returns 1 while `enabled` is false.
 */
export function useFitScale(frame: RefObject<HTMLElement | null>, width: number, enabled = true) {
  const [fit, setFit] = useState(1);

  useLayoutEffect(() => {
    const el = frame.current;
    if (!enabled || !el) return;
    const update = () => setFit(el.clientWidth / width);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [frame, width, enabled]);

  return enabled ? fit : 1;
}
