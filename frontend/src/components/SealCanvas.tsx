'use client';

import { useEffect, useRef } from 'react';

interface SealCanvasProps {
  size?: number;
  className?: string;
}

// A slowly rotating embossed platinum Seal of the Court, drawn on canvas with
// requestAnimationFrame. Device-pixel-ratio aware, paused when the tab is
// hidden, and frozen for visitors who prefer reduced motion.
export function SealCanvas({ size = 360, className = '' }: SealCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const R = size / 2 - 6;

    let raf = 0;
    let angle = 0;
    let last = performance.now();
    let running = true;

    const metal = (a: number) => {
      const g = ctx.createLinearGradient(-R, -R, R, R);
      g.addColorStop(0, `rgba(238,240,246,${a})`);
      g.addColorStop(0.5, `rgba(198,202,214,${a})`);
      g.addColorStop(1, `rgba(126,130,144,${a})`);
      return g;
    };

    const drawTriangle = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - s * 0.7, y + s * 1.4);
      ctx.quadraticCurveTo(x, y + s * 1.9, x + s * 0.7, y + s * 1.4);
      ctx.closePath();
      ctx.stroke();
    };

    const render = (now: number) => {
      const dt = Math.min(now - last, 60);
      last = now;
      if (!reduce && running) angle += dt * 0.00009 * Math.PI * 2;

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(cx, cy);

      // soft engraved field behind the seal (no flat gradient fill of the page)
      const halo = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.05);
      halo.addColorStop(0, 'rgba(59,110,240,0.06)');
      halo.addColorStop(1, 'rgba(59,110,240,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(angle);

      // outer rings
      ctx.lineWidth = 2;
      ctx.strokeStyle = metal(0.85);
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(214,217,226,0.3)';
      ctx.beginPath();
      ctx.arc(0, 0, R - 7, 0, Math.PI * 2);
      ctx.stroke();

      // engraved tick ring
      const ticks = 72;
      ctx.strokeStyle = 'rgba(214,217,226,0.4)';
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        const r1 = R - 9;
        const r2 = i % 6 === 0 ? R - 20 : R - 14;
        ctx.lineWidth = i % 6 === 0 ? 1.2 : 0.6;
        ctx.beginPath();
        ctx.moveTo(r1 * Math.cos(a), r1 * Math.sin(a));
        ctx.lineTo(r2 * Math.cos(a), r2 * Math.sin(a));
        ctx.stroke();
      }

      // inner ring
      ctx.lineWidth = 1;
      ctx.strokeStyle = metal(0.8);
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.56, 0, Math.PI * 2);
      ctx.stroke();

      // the scales of justice motif
      const u = R * 0.5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = metal(0.95);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -u * 0.62);
      ctx.lineTo(0, u * 0.7);
      ctx.stroke();

      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-u * 0.62, -u * 0.34);
      ctx.lineTo(u * 0.62, -u * 0.34);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      drawTriangle(-u * 0.62, -u * 0.34, u * 0.2);
      drawTriangle(u * 0.62, -u * 0.34, u * 0.2);

      ctx.fillStyle = metal(0.95);
      ctx.beginPath();
      ctx.arc(0, -u * 0.62, u * 0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillRect(-u * 0.2, u * 0.7, u * 0.4, u * 0.08);

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    const onVisibility = () => {
      running = document.visibilityState === 'visible';
      last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [size]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
