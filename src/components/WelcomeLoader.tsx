import React, { useEffect, useState } from 'react';

interface WelcomeLoaderProps {
  onFinish: () => void;
}

export const WelcomeLoader: React.FC<WelcomeLoaderProps> = ({ onFinish }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const exitDelay = prefersReduced ? 450 : 1400;
    const unmountDelay = prefersReduced ? 650 : 1920;

    const tExit = window.setTimeout(() => setExiting(true), exitDelay);
    const tDone = window.setTimeout(() => onFinish(), unmountDelay);

    const dismiss = () => {
      setExiting(true);
      window.setTimeout(() => onFinish(), 320);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKey);
    };
  }, [onFinish]);

  return (
    <div
      data-testid="welcome-loader"
      role="status"
      aria-live="polite"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => onFinish(), 320);
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#FAFAFA] dark:bg-[#09090B] text-[#111113] dark:text-[#F5F5F7] select-none cursor-pointer transition-all duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'opacity-0 scale-[1.018] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <h1 className="welcome-text-rise px-6 text-center text-[clamp(2rem,4.4vw,3.4rem)] font-semibold tracking-[-0.03em] leading-none text-balance">
        Welcome Strategist
      </h1>
    </div>
  );
};
