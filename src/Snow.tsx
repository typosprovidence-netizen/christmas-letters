import { useEffect, useRef } from 'react';

type Particle = { x: number; y: number; size: number; opacity: number; speed: number; sway: number };

export function Snow({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let particles: Particle[] = [];

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const resolution = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * resolution);
      canvas.height = Math.round(height * resolution);
      context.setTransform(resolution, 0, 0, resolution, 0, 0);
      const lowPower = (navigator.hardwareConcurrency || 4) <= 4;
      const count = width < 700 || lowPower ? 27 : 56;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 0.6 + Math.random() * 1.45,
        opacity: 0.13 + Math.random() * 0.38,
        speed: 8 + Math.random() * 16,
        sway: Math.random() * 6,
      }));
    }

    function draw(time: number) {
      if (!context) return;
      frame = requestAnimationFrame(draw);
      if (last && time - last < 29) return;
      const elapsed = last ? Math.min((time - last) / 1_000, 0.064) : 0;
      last = time;
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#ebddbd';

      for (const flake of particles) {
        flake.y += flake.speed * elapsed;
        flake.x += Math.cos(flake.sway + time / 3900) * 11 * elapsed;
        if (flake.y > height + 4) flake.y = -4;
        if (flake.x < -4) flake.x = width + 4;
        if (flake.x > width + 4) flake.x = -4;
        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
        context.fill();
      }
    }

    function visibility() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }

    resize();
    visibility();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [active]);

  return active ? <canvas className="snow" aria-hidden="true" ref={canvasRef} /> : null;
}
