'use client';

import React, { useEffect, useRef, useState } from 'react';

interface CinematicRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
}

/**
 * Progressive, GPU-friendly scroll reveal wrapper.
 * Automatically renders immediately without translation when `prefers-reduced-motion` is enabled.
 */
export const CinematicReveal: React.FC<CinematicRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  direction = 'up',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === 'up'
      ? 'translate3d(0, 26px, 0) scale(0.985)'
      : direction === 'left'
      ? 'translate3d(-26px, 0, 0) scale(0.985)'
      : direction === 'right'
      ? 'translate3d(26px, 0, 0) scale(0.985)'
      : 'translate3d(0, 0, 0) scale(0.985)';

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transition: `opacity 850ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 850ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
        willChange: isVisible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
};
