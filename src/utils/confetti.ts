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

const BIRTHDAY_COLORS = [
  "#f472b6",
  "#fbbf24",
  "#a855f7",
  "#00babc",
  "#fb7185",
  "#facc15",
];

/**
 * Birthday easter egg: a single realistic burst from the bottom of the screen,
 * in birthday colors.
 */
export function burstBirthdayConfetti(): void {
  if (typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const count = 160;
  const base: confetti.Options = {
    origin: { y: 0.9 },
    colors: BIRTHDAY_COLORS,
    disableForReducedMotion: true,
    zIndex: 2147483647,
  };
  const fire = (
    particleRatio: number,
    opts: Partial<confetti.Options> = {},
  ): void => {
    confetti({
      ...base,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  };

  fire(0.25, { spread: 26, startVelocity: 55 });
  fire(0.2, { spread: 60 });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
  fire(0.1, { spread: 120, startVelocity: 45 });

  // Side cannons (the "school pride" pattern): three shots from each side.
  for (let shot = 0; shot < 3; shot++) {
    window.setTimeout(() => {
      confetti({
        ...base,
        particleCount: 40,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        ...base,
        particleCount: 40,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, shot * 180);
  }
}
