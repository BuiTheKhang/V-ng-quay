import React, { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  active: boolean;
  loop?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  trail: Array<{ x: number; y: number }>;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

const FIREWORK_PALETTES = [
  ['#DFAC26', '#FDE68A', '#FFFBEB'], // Champagne Gold
  ['#F59E0B', '#FCD34D', '#FFFFFF'], // Warm Amber & Pearl
  ['#3B82F6', '#93C5FD', '#EFF6FF'], // Royal Sapphire
  ['#F43F5E', '#FDA4AF', '#FFF1F2'], // Festive Rose
  ['#10B981', '#6EE7B7', '#ECFDF5'], // Emerald Spark
];

export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({
  active,
  loop = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const explodeAt = (x: number, y: number) => {
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const count = 64 + Math.floor(Math.random() * 28);

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 2.8 + Math.random() * 7.2;

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.015 + Math.random() * 0.014,
          color: palette[i % palette.length],
          size: 2 + Math.random() * 2.2,
          trail: [],
        });
      }
    };

    const spawnRocket = (xRatio?: number) => {
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const startX =
        xRatio !== undefined
          ? width * xRatio
          : width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.14 + Math.random() * 0.34);

      rockets.push({
        x: startX,
        y: height * 0.88,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -(20 + Math.random() * 6),
        targetY,
        color: palette[0],
      });
    };

    // Immediate instant bursts on frame 1 so fireworks appear right away
    explodeAt(width * 0.26, height * 0.28);
    explodeAt(width * 0.74, height * 0.26);
    window.setTimeout(() => explodeAt(width * 0.5, height * 0.2), 70);

    let launchIntervalId: number | null = null;
    if (loop) {
      launchIntervalId = window.setInterval(() => {
        spawnRocket();
      }, 380);
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Update & draw fast-rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.28;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -2) {
          explodeAt(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      // Update & draw explosion sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.1;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.5;
          ctx.lineWidth = p.size * 0.75;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(rafId);
      if (launchIntervalId !== null) {
        window.clearInterval(launchIntervalId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, loop]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[60] pointer-events-none w-full h-full"
    />
  );
};
