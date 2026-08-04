'use client';

// Hero background: WebGL render loop runs entirely off the main thread via
// OffscreenCanvas, so shader compile, uniform updates, and draw calls never
// touch the main thread - this component only forwards resize/visibility
// signals the worker has no DOM access to observe itself.
//
// The worker lives at /public/particle-worker.js as a plain, unbundled JS
// file loaded by URL rather than `new Worker(new URL('./file.ts',
// import.meta.url))` - see that file's header for why.

import { useEffect, useRef, useState } from 'react';
import type { ParticleReadyMessage, ParticleWorkerMessage } from './particle-worker-types';

type Props = { className?: string };

export function ParticleBackground({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !('transferControlToOffscreen' in canvas)) return;

    const offscreen = canvas.transferControlToOffscreen();
    const worker = new Worker('/particle-worker.js');

    worker.onmessage = (event: MessageEvent<ParticleReadyMessage>) => {
      if (event.data.type === 'ready') setReady(true);
    };

    function post(message: ParticleWorkerMessage, transfer?: Transferable[]) {
      worker.postMessage(message, transfer ?? []);
    }

    // Floored at 1 (matching the original library's minPixelRatio={1}):
    // without the floor, zooming out drops devicePixelRatio below 1,
    // shrinking the backing store below "1 pixel per CSS pixel" and
    // making the fixed-size dither cells cover more physical screen area
    // the further out you zoom.
    function currentDpr() {
      return Math.max(1, window.devicePixelRatio || 1);
    }

    const rect = canvas.getBoundingClientRect();
    post({ type: 'init', canvas: offscreen, width: rect.width, height: rect.height, dpr: currentDpr() }, [offscreen]);

    // devicePixelRatio changes with browser zoom, not just display changes
    // - recomputing it per resize (not reusing the value from mount) is
    // what keeps the pattern's scale consistent as the user zooms.
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      post({ type: 'resize', width: r.width, height: r.height, dpr: currentDpr() });
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      post({ type: 'visible', value: entry.isIntersecting });
    }, { threshold: 0 });
    io.observe(canvas);

    function onVisibilityChange() {
      post({ type: 'tabVisible', value: document.visibilityState === 'visible' });
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      worker.terminate();
    };
  }, []);

  return (
    <div className={`absolute inset-0 ${className ?? ''}`}>
      {/*
        Static approximation of the shader's resting look, painted
        immediately with no JS/worker startup delay. The canvas stays at
        CSS opacity 0 (independent of its own WebGL alpha: false) until
        the worker reports its first real frame drawn, then fades in.
      */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 30% 15%, rgba(61,51,133,0.35), transparent),' +
            '#09090b',
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{
          opacity: ready ? 1 : 0,
          transition: 'opacity 500ms ease',
        }}
      />
    </div>
  );
}
