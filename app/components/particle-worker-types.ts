// Message protocol between ParticleBackground (main thread) and its
// off-main-thread render worker (public/particle-worker.js). Kept as a
// shared type so the two sides can't drift out of sync with each other.

export type ParticleInitMessage = {
  type: 'init';
  canvas: OffscreenCanvas;
  width: number;
  height: number;
  dpr: number;
};

export type ParticleResizeMessage = {
  type: 'resize';
  width: number;
  height: number;
  dpr: number;
};

export type ParticleVisibilityMessage = {
  type: 'visible' | 'tabVisible';
  value: boolean;
};

// Main thread -> worker.
export type ParticleWorkerMessage =
  | ParticleInitMessage
  | ParticleResizeMessage
  | ParticleVisibilityMessage;

// Worker -> main thread, sent once after the first successful draw call,
// so the canvas can fade in instead of popping in opaque mid-frame.
export type ParticleReadyMessage = {
  type: 'ready';
};
