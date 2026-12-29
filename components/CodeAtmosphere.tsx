"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number; y: number; z: number; vx: number; vy: number;
  radius: number; phase: number;
};

const fragments = [
  "const solution = await build(requirements);",
  "if (response.ok) return response.data;",
  "interface SystemIntegration {",
  "  connect(source, destination): Promise<void>",
  "SELECT * FROM workflows WHERE active = true;",
  "export default function Experience() {",
  "  const [state, setState] = useState();",
  "git push origin main  // deploy",
  "await Promise.all(services.map(connect));",
  "return validate(architecture).then(ship);",
  "class IntelligenceEngine extends Core {",
  "const result = data.reduce((acc, item) =>",
  "  ({ ...acc, [item.id]: item.value }), {});",
  "npm run build && npm run deploy",
];

const glyphs = ["{ }", "</>", "=>", "01", "&&", "[]", "API", "SQL", "λ", "git", "++", "fn()"];

export default function CodeAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frameInterval = window.innerWidth <= 700 ? 1000 / 30 : 1000 / 40;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let last = 0;
    let scroll = window.scrollY;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let elapsed = 0;

    const particles: Particle[] = [];
    let rain: { x: number; y: number; speed: number; chars: string[] }[] = [];
    const count = Math.min(105, Math.max(55, Math.floor(window.innerWidth / 13)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75,
        vx: (Math.random() - .5) * .00012,
        vy: (Math.random() - .5) * .00012,
        radius: .7 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.ceil(width / 54);
      rain = Array.from({ length: columns }, (_, i) => ({
        x: i * 54 + 8, y: Math.random() * height, speed: .018 + Math.random() * .045,
        chars: Array.from({ length: 9 }, () => glyphs[Math.floor(Math.random() * glyphs.length)]),
      }));
    };

    const onScroll = () => { scroll = window.scrollY; };
    const onPointer = (event: PointerEvent) => {
      targetX = (event.clientX / Math.max(width, 1) - .5) * 2;
      targetY = (event.clientY / Math.max(height, 1) - .5) * 2;
    };

    const draw = (time: number) => {
      if (document.hidden) return;
      if (!reduceMotion && time - lastFrame < frameInterval) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(Math.max(0, time - (last || time)), 40);
      last = time;
      lastFrame = time;
      // Respect reduced-motion preferences while preserving the technical backdrop.
      const motionScale = reduceMotion ? 0 : 1;
      elapsed += dt * motionScale;
      pointerX += (targetX - pointerX) * .035;
      pointerY += (targetY - pointerY) * .035;
      const drift = Math.sin(elapsed * .00018) * 10;
      const parallax = Math.max(-90, Math.min(90, scroll * -.045));

      ctx.clearRect(0, 0, width, height);

      // Deep blue ambient light pools.
      const glow = (x: number, y: number, radius: number, color: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(5, 13, 26, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      };
      glow(width * (.18 + pointerX * .035), height * (.27 + pointerY * .025) + parallax * .3, Math.max(width * .42, 300), "rgba(30, 105, 225, .25)");
      glow(width * (.83 - pointerX * .025), height * .72 - parallax * .25, Math.max(width * .38, 280), "rgba(45, 91, 195, .21)");

      // Fine technical grid with a slow perspective drift.
      ctx.save();
      ctx.translate(pointerX * -7, (elapsed * .006 + parallax * .2) % 48);
      ctx.strokeStyle = "rgba(110, 157, 226, .11)";
      ctx.lineWidth = 1;
      for (let x = -48; x < width + 48; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, -48); ctx.lineTo(x, height + 48); ctx.stroke();
      }
      for (let y = -48; y < height + 48; y += 48) {
        ctx.beginPath(); ctx.moveTo(-48, y); ctx.lineTo(width + 48, y); ctx.stroke();
      }
      ctx.restore();

      // Network particles and their proximity connections.
      const points = particles.map((p) => {
        {
          p.x += p.vx * dt * motionScale * (1 + p.z);
          p.y += p.vy * dt * motionScale * (1 + p.z);
          if (p.x < -.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -.04;
          if (p.y < -.04) p.y = 1.04;
          if (p.y > 1.04) p.y = -.04;
        }
        return {
          x: p.x * width + pointerX * 13 * p.z,
          y: p.y * height + parallax * p.z + pointerY * 9 * p.z,
          p,
        };
      });

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const limit = 135 * Math.min(a.p.z, b.p.z);
          if (distance < limit) {
            const alpha = (1 - distance / limit) * .34;
            ctx.strokeStyle = `rgba(94, 157, 255, ${alpha})`;
            ctx.lineWidth = .65;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }

      for (const point of points) {
        const pulse = .65 + Math.sin(elapsed * .0014 + point.p.phase) * .35;
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.p.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(164, 205, 255, ${.34 + point.p.z * .55})`;
        ctx.shadowColor = "rgba(75, 145, 255, .9)";
        ctx.shadowBlur = 9 * point.p.z;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Slow-moving streams of code at the edges and through open space.
      ctx.font = "11px ui-monospace, SFMono-Regular, Consolas, monospace";
      ctx.textBaseline = "middle";
      fragments.forEach((line, i) => {
        const lane = i % 2 === 0 ? width * .025 : width * .69;
        const yBase = ((i * 117 + elapsed * (.012 + (i % 3) * .004) + parallax * .45) % (height + 180)) - 70;
        const x = lane + Math.sin(elapsed * .00035 + i) * 22 + pointerX * (i % 2 ? -12 : 12);
        const fade = Math.min(1, yBase / 95, (height - yBase) / 95);
        ctx.fillStyle = `rgba(139, 188, 255, ${Math.max(.06, .25 * fade)})`;
        ctx.fillText(line, x, yBase);
      });

      // Floating syntax glyphs with independent orbital motion.
      glyphs.forEach((glyph, i) => {
        const x = width * (.08 + ((i *  .173) % .84)) + Math.sin(elapsed * .00022 + i * 1.7) * 24 + pointerX * (i % 2 ? 18 : -18);
        const y = height * (.12 + ((i * .237) % .78)) + Math.cos(elapsed * .00025 + i) * 18 + parallax * (.35 + (i % 3) * .12);
        ctx.font = `${15 + (i % 3) * 4}px ui-monospace, monospace`;
        ctx.fillStyle = `rgba(130, 185, 255, ${.22 + (Math.sin(elapsed * .001 + i) + 1) * .09})`;
        ctx.fillText(glyph, x, y);
      });

      // Cascading syntax rain: each column has its own velocity and character trail.
      {
        ctx.textBaseline = "top";
        rain.forEach((column, i) => {
          column.y += column.speed * dt * motionScale;
          if (column.y > height + 180) {
            column.y = -Math.random() * 260;
            column.speed = .018 + Math.random() * .045;
            column.chars = Array.from({ length: 9 }, () => glyphs[Math.floor(Math.random() * glyphs.length)]);
          }
          column.chars.forEach((char, j) => {
            const y = column.y - j * 19;
            if (y < -20 || y > height + 20) return;
            const alpha = (1 - j / column.chars.length) * (j === 0 ? .62 : .24);
            ctx.font = j === 0 ? "bold 13px ui-monospace, monospace" : "11px ui-monospace, monospace";
            ctx.fillStyle = j === 0
              ? `rgba(188, 220, 255, ${alpha})`
              : `rgba(92, 158, 255, ${alpha})`;
            ctx.shadowColor = j === 0 ? "rgba(104, 170, 255, .9)" : "transparent";
            ctx.shadowBlur = j === 0 ? 12 : 0;
            ctx.fillText(char, column.x + Math.sin(elapsed * .0007 + i) * 3, y);
          });
        });
        ctx.shadowBlur = 0;
      }

      // A scanning beam gives the scene a live, instrument-panel quality.
      const scanY = (elapsed * .035 + parallax * .7) % (height + 180) - 90;
      const beam = ctx.createLinearGradient(0, scanY - 55, 0, scanY + 55);
      beam.addColorStop(0, "rgba(80, 145, 255, 0)");
      beam.addColorStop(.5, "rgba(80, 155, 255, .10)");
      beam.addColorStop(1, "rgba(80, 145, 255, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(0, scanY - 55, width, 110);

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw(0);
    };
    const onVisibilityChange = () => {
      if (!document.hidden && !reduceMotion) {
        last = 0;
        lastFrame = 0;
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (reduceMotion) draw(0);
    else frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div className="code-atmosphere" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
