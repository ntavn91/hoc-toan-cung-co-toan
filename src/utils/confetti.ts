import confetti from 'canvas-confetti';

let confettiCanvas: HTMLCanvasElement | null = null;
let confettiCannon: confetti.CreateTypes | null = null;
let canvasSessionId = 0;
let inFlightCount = 0;
let waveTimers: ReturnType<typeof setTimeout>[] = [];
let safetyCleanupTimer: ReturnType<typeof setTimeout> | null = null;
let fadeOutTimer: ReturnType<typeof setTimeout> | null = null;

const SAFETY_CLEANUP_MS = 3200;
const FADE_OUT_MS = 240;

function clearWaveTimers() {
  for (const timer of waveTimers) {
    clearTimeout(timer);
  }
  waveTimers = [];
}

function clearCleanupTimers() {
  if (safetyCleanupTimer !== null) {
    clearTimeout(safetyCleanupTimer);
    safetyCleanupTimer = null;
  }
  if (fadeOutTimer !== null) {
    clearTimeout(fadeOutTimer);
    fadeOutTimer = null;
  }
}

function destroyCanvas() {
  clearCleanupTimers();
  clearWaveTimers();

  const cannon = confettiCannon;
  const canvas = confettiCanvas;

  confettiCannon = null;
  confettiCanvas = null;
  inFlightCount = 0;
  canvasSessionId += 1;

  if (cannon) {
    try {
      cannon.reset();
    } catch {
      // Ignore reset errors
    }
  }

  if (canvas) {
    try {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    } catch {
      // Ignore context clear errors
    }
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  }
}

function ensureCannon(): { cannon: confetti.CreateTypes; sessionId: number } | null {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) {
    return null;
  }

  clearCleanupTimers();

  if (confettiCanvas && confettiCannon && document.body.contains(confettiCanvas)) {
    confettiCanvas.style.opacity = '1';
    return { cannon: confettiCannon, sessionId: canvasSessionId };
  }

  // Clean up any stale reference before creating a fresh canvas
  destroyCanvas();

  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '100';
  canvas.style.opacity = '1';
  canvas.style.transition = `opacity ${FADE_OUT_MS}ms ease-out`;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  confettiCanvas = canvas;
  // Disable Web Worker / OffscreenCanvas to prevent frozen confetti debris from remaining on screen
  confettiCannon = confetti.create(canvas, {
    resize: true,
    useWorker: false,
  });
  canvasSessionId += 1;
  inFlightCount = 0;

  return { cannon: confettiCannon, sessionId: canvasSessionId };
}

function scheduleSafetyCleanup(sessionId: number) {
  clearCleanupTimers();
  safetyCleanupTimer = setTimeout(() => {
    if (sessionId !== canvasSessionId || !confettiCanvas) return;
    confettiCanvas.style.opacity = '0';
    fadeOutTimer = setTimeout(() => {
      if (sessionId !== canvasSessionId) return;
      destroyCanvas();
    }, FADE_OUT_MS);
  }, SAFETY_CLEANUP_MS);
}

function onEmitSettled(sessionId: number) {
  if (sessionId !== canvasSessionId) return;
  inFlightCount = Math.max(0, inFlightCount - 1);
  if (inFlightCount === 0 && waveTimers.length === 0) {
    destroyCanvas();
  }
}

function emit(options: confetti.Options) {
  const active = ensureCannon();
  if (!active) return;

  const { cannon, sessionId } = active;
  inFlightCount += 1;
  scheduleSafetyCleanup(sessionId);

  const result = cannon(options);
  if (result && typeof result.then === 'function') {
    result.then(
      () => onEmitSettled(sessionId),
      () => onEmitSettled(sessionId)
    );
  } else {
    onEmitSettled(sessionId);
  }
}

function scheduleWave(delayMs: number, fn: () => void) {
  const timer = setTimeout(() => {
    waveTimers = waveTimers.filter((t) => t !== timer);
    fn();
  }, delayMs);
  waveTimers.push(timer);
}

export function fireConfetti() {
  fireMultiWaveFireworks('chap1');
}

/**
 * Multi-wave particle fireworks celebration (Pháo hoa hạt nhiều đợt)
 * Emits 4 coordinated waves of particles with customized chapter colors
 */
export function fireMultiWaveFireworks(theme: 'chap1' | 'chap2' = 'chap2') {
  try {
    clearWaveTimers();

    const isChap1 = theme === 'chap1';

    // Chapter-specific palettes:
    // Chap 1: Ancient ruin amber gold, mystic cyan, emerald jade, bronze
    // Chap 2: Celestial Daoist gold, imperial purple, heavenly cyan, radiant starlight
    const colors = isChap1
      ? ['#fbbf24', '#38bdf8', '#34d399', '#f59e0b', '#06b6d4', '#ffffff']
      : ['#f59e0b', '#c084fc', '#5eead4', '#fcd34d', '#a855f7', '#ffffff'];

    // Wave 1: Immediate central burst
    emit({
      particleCount: 65,
      spread: 75,
      startVelocity: 35,
      origin: { x: 0.5, y: 0.55 },
      colors,
      ticks: 150,
      gravity: 1.0,
      scalar: 1.1,
    });

    // Wave 2: Dual angled side cannons (+180ms)
    scheduleWave(180, () => {
      emit({
        particleCount: 50,
        angle: 60,
        spread: 60,
        startVelocity: 45,
        origin: { x: 0.05, y: 0.65 },
        colors,
        ticks: 160,
        gravity: 1.0,
      });
      emit({
        particleCount: 50,
        angle: 120,
        spread: 60,
        startVelocity: 45,
        origin: { x: 0.95, y: 0.65 },
        colors,
        ticks: 160,
        gravity: 1.0,
      });
    });

    // Wave 3: Cascading sky rain of glittering particles (+380ms)
    scheduleWave(380, () => {
      emit({
        particleCount: 75,
        spread: 120,
        startVelocity: 25,
        origin: { x: 0.5, y: 0.2 },
        colors,
        ticks: 170,
        gravity: 0.95,
        scalar: 0.95,
      });
    });

    // Wave 4: Grand finale star blooming (+620ms)
    scheduleWave(620, () => {
      emit({
        particleCount: 45,
        spread: 90,
        startVelocity: 30,
        origin: { x: 0.5, y: 0.45 },
        colors,
        ticks: 145,
        gravity: 1.0,
        shapes: ['circle'],
        scalar: 1.25,
      });
    });
  } catch {
    // Graceful fallback
  }
}

/**
 * Pháo hoa mini (canvas-confetti) tự động bắn nhẹ quanh khung huy hiệu khi học sinh thăng cấp cảnh giới
 */
export function fireMiniMilestoneConfetti(
  origin = { x: 0.5, y: 0.2 },
  customColors?: string[]
) {
  try {
    const colors =
      customColors || ['#fbbf24', '#f59e0b', '#c084fc', '#38bdf8', '#34d399', '#ffffff'];

    // Left cannon mini burst
    emit({
      particleCount: 28,
      angle: 70,
      spread: 45,
      startVelocity: 26,
      origin: { x: Math.max(0.1, origin.x - 0.15), y: origin.y },
      colors,
      ticks: 120,
      gravity: 1.1,
      scalar: 0.9,
    });

    // Right cannon mini burst
    emit({
      particleCount: 28,
      angle: 110,
      spread: 45,
      startVelocity: 26,
      origin: { x: Math.min(0.9, origin.x + 0.15), y: origin.y },
      colors,
      ticks: 120,
      gravity: 1.1,
      scalar: 0.9,
    });
  } catch {
    // Graceful fallback
  }
}

