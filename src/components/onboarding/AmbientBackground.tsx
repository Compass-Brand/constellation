import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  opacityDirection: number;
  vx: number;
  vy: number;
  phase: number;
}

const PARTICLE_COUNT = 60;
const GOLDENROD = { r: 194, g: 166, b: 118 };

function createParticle(width: number, height: number): Particle {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 3 + Math.random() * 4,
    opacity: 0.08 + Math.random() * 0.12,
    opacityDirection: Math.random() > 0.5 ? 1 : -1,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    phase: Math.random() * Math.PI * 2,
  };
}

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    resize();

    particlesRef.current = Array.from({ length: PARTICLE_COUNT }, () =>
      createParticle(canvas.width, canvas.height),
    );

    let time = 0;

    const animate = () => {
      time += 0.005;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particlesRef.current) {
        const sineOffset = Math.sin(time + p.phase) * 0.15;
        p.x += p.vx + sineOffset;
        p.y += p.vy + Math.cos(time + p.phase) * 0.1;

        p.opacity += p.opacityDirection * 0.0008;
        if (p.opacity >= 0.20) {
          p.opacityDirection = -1;
        } else if (p.opacity <= 0.06) {
          p.opacityDirection = 1;
        }

        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.y < -10) p.y = canvas.height + 10;
        if (p.y > canvas.height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${GOLDENROD.r}, ${GOLDENROD.g}, ${GOLDENROD.b}, ${p.opacity})`;
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-background"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
