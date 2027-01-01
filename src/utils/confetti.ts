import confetti from "canvas-confetti";

/**
 * Fires a canvas-confetti "realistic" burst (the preset from the official
 * canvas-confetti demo) from the bottom of the viewport: pieces shoot up,
 * spread out, then fall back down under gravity.
 */
export function burstConfetti(): void {
  if (typeof document === "undefined") return;

  const count = 200;
  const defaults = {
    origin: { y: 0.9 },
    zIndex: 2147483647,
    disableForReducedMotion: true,
  };

  const fire = (
    particleRatio: number,
    opts: Partial<confetti.Options> = {},
  ): void => {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  };

  // Mirrors https://www.kirilv.com/canvas-confetti/ "realistic" demo.
  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });
  fire(0.2, {
    spread: 60,
  });
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}
