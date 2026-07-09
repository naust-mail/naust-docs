'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const GrainGradient = dynamic(
  () => import('@paper-design/shaders-react').then(m => m.GrainGradient),
  { ssr: false },
);

const Dithering = dynamic(
  () => import('@paper-design/shaders-react').then(m => m.Dithering),
  { ssr: false },
);

type Props = { className?: string };

function useIsVisible(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return visible;
}

export function ParticleBackground({ className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useIsVisible(ref);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div ref={ref} className={`absolute inset-0 ${className ?? ''}`}>
      {ready && (
        <>
          <GrainGradient
            className="absolute inset-0 w-full h-full"
            colors={['#0c0b1e', '#110f2e', '#00000000']}
            colorBack="#09090b"
            softness={1}
            intensity={0.35}
            noise={0.55}
            speed={visible ? 0.3 : 0}
            shape="corners"
            minPixelRatio={1}
            maxPixelCount={1280}
          />
          <Dithering
            className="absolute inset-0 w-full h-full"
            colorBack="#00000000"
            colorFront="#2e2b6e"
            shape="warp"
            type="4x4"
            scale={0.5}
            speed={visible ? 0.2 : 0}
            minPixelRatio={1}
          />
        </>
      )}
    </div>
  );
}
