'use client';

import { useEffect, useRef } from 'react';

// Animated drafting backdrop: a slowly drifting blueprint grid, dashed route
// arcs sweeping across the paper, and roaming instrument crosshairs. Canvas,
// devicePixelRatio-aware, paused when the tab is hidden, honors
// prefers-reduced-motion (single static paint).
interface Arc {
  cx: number;
  cy: number;
  r: number;
  a0: number;
  span: number;
  speed: number;
  hue: number; // 0 cyan, 1 orange
}

interface Cross {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

export default function BlueprintCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cv: HTMLCanvasElement = canvas;
    const c2d: CanvasRenderingContext2D = ctx;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = true;
    let t = 0;
    let arcs: Arc[] = [];
    let crosses: Cross[] = [];
    let gridOffset = 0;

    const CYAN = '31,143,176';
    const ORANGE = '255,106,61';
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    function build() {
      const arcCount = Math.max(3, Math.min(7, Math.floor(width / 320)));
      arcs = Array.from({ length: arcCount }, () => ({
        cx: rand(0, width),
        cy: rand(0, height),
        r: rand(120, Math.max(160, Math.min(width, height) * 0.5)),
        a0: rand(0, Math.PI * 2),
        span: rand(Math.PI * 0.4, Math.PI * 1.2),
        speed: rand(0.00004, 0.00014) * (Math.random() < 0.5 ? -1 : 1),
        hue: Math.random() < 0.32 ? 1 : 0,
      }));
      const crossCount = Math.max(3, Math.min(8, Math.floor((width * height) / 220000)));
      crosses = Array.from({ length: crossCount }, () => ({
        x: rand(0, width),
        y: rand(0, height),
        vx: rand(-0.12, 0.12),
        vy: rand(-0.08, 0.08),
        size: rand(8, 16),
      }));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      cv.width = Math.floor(width * dpr);
      cv.height = Math.floor(height * dpr);
      cv.style.width = `${width}px`;
      cv.style.height = `${height}px`;
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function drawGrid(offset: number) {
      const step = 26;
      c2d.lineWidth = 1;
      c2d.strokeStyle = `rgba(${CYAN},0.10)`;
      const o = offset % step;
      c2d.beginPath();
      for (let x = -step + o; x <= width + step; x += step) {
        c2d.moveTo(x, 0);
        c2d.lineTo(x, height);
      }
      for (let y = -step + o; y <= height + step; y += step) {
        c2d.moveTo(0, y);
        c2d.lineTo(width, y);
      }
      c2d.stroke();

      // Stronger major lines every 5th cell.
      c2d.strokeStyle = `rgba(${CYAN},0.18)`;
      const major = step * 5;
      const mo = offset % major;
      c2d.beginPath();
      for (let x = -major + mo; x <= width + major; x += major) {
        c2d.moveTo(x, 0);
        c2d.lineTo(x, height);
      }
      for (let y = -major + mo; y <= height + major; y += major) {
        c2d.moveTo(0, y);
        c2d.lineTo(width, y);
      }
      c2d.stroke();
    }

    function drawArcs() {
      c2d.lineWidth = 1.4;
      c2d.setLineDash([7, 7]);
      for (const a of arcs) {
        const start = a.a0 + t * a.speed;
        c2d.strokeStyle = `rgba(${a.hue ? ORANGE : CYAN},${a.hue ? 0.22 : 0.26})`;
        c2d.beginPath();
        c2d.arc(a.cx, a.cy, a.r, start, start + a.span);
        c2d.stroke();
        // Progress marker dot at the leading edge.
        const mx = a.cx + Math.cos(start + a.span) * a.r;
        const my = a.cy + Math.sin(start + a.span) * a.r;
        c2d.setLineDash([]);
        c2d.fillStyle = `rgba(${a.hue ? ORANGE : CYAN},0.6)`;
        c2d.beginPath();
        c2d.arc(mx, my, 2.4, 0, Math.PI * 2);
        c2d.fill();
        c2d.setLineDash([7, 7]);
      }
      c2d.setLineDash([]);
    }

    function drawCrosses() {
      c2d.lineWidth = 1;
      c2d.strokeStyle = `rgba(${CYAN},0.4)`;
      for (const cr of crosses) {
        cr.x += reduced ? 0 : cr.vx;
        cr.y += reduced ? 0 : cr.vy;
        if (cr.x < -20) cr.x = width + 20;
        if (cr.x > width + 20) cr.x = -20;
        if (cr.y < -20) cr.y = height + 20;
        if (cr.y > height + 20) cr.y = -20;
        const s = cr.size;
        c2d.beginPath();
        c2d.moveTo(cr.x - s, cr.y);
        c2d.lineTo(cr.x + s, cr.y);
        c2d.moveTo(cr.x, cr.y - s);
        c2d.lineTo(cr.x, cr.y + s);
        c2d.stroke();
        c2d.beginPath();
        c2d.arc(cr.x, cr.y, s * 0.5, 0, Math.PI * 2);
        c2d.stroke();
      }
    }

    function paint() {
      c2d.clearRect(0, 0, width, height);
      drawGrid(gridOffset);
      drawArcs();
      drawCrosses();
    }

    function frame() {
      if (!running) return;
      t += 16;
      gridOffset += 0.12;
      paint();
      raf = requestAnimationFrame(frame);
    }

    function onVisibility() {
      running = !document.hidden;
      if (running && !reduced) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    if (reduced) {
      paint();
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
