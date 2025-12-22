"use client";

import React, { useEffect, useRef, useCallback } from 'react';

const easeInExpo = (t) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10));

const tweenValue = (start, end, p, ease = false) => {
  const delta = end - start;
  const easeFn = ease === 'inExpo' ? easeInExpo : (x) => x;
  return start + delta * easeFn(p);
};

const tweenDisc = (disc, startDisc, endDisc) => {
  disc.x = tweenValue(startDisc.x, endDisc.x, disc.p);
  disc.y = tweenValue(startDisc.y, endDisc.y, disc.p, 'inExpo');
  disc.w = tweenValue(startDisc.w, endDisc.w, disc.p);
  disc.h = tweenValue(startDisc.h, endDisc.h, disc.p);
  return disc;
};

const initParticle = (start = false, particleArea) => {
  const sx = particleArea.sx + particleArea.sw * Math.random();
  const ex = particleArea.ex + particleArea.ew * Math.random();
  const dx = ex - sx;
  const y = start ? particleArea.h * Math.random() : particleArea.h;
  const r = 0.5 + Math.random() * 4;
  const vy = 0.5 + Math.random();
  return {
    x: sx,
    sx,
    dx,
    y,
    vy,
    p: 0,
    r,
    c: `rgba(255, 255, 255, ${Math.random()})`,
  };
};

const BlackHole = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const animationRef = useRef(null);
  const stateRef = useRef({
    discs: [],
    lines: [],
    particles: [],
    clip: {},
    linesCanvas: null,
    rect: null,
    render: null,
  });

  const setSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpi = window.devicePixelRatio || 1;

    stateRef.current.rect = rect;
    stateRef.current.render = {
      width: rect.width,
      height: rect.height,
      dpi,
    };

    canvas.width = rect.width * dpi;
    canvas.height = rect.height * dpi;
  }, []);

  const setDiscs = useCallback(() => {
    const { rect } = stateRef.current;
    if (!rect) return;

    const { width, height } = rect;
    const discs = [];

    const startDisc = {
      x: width * 0.5,
      y: height * 0.45,
      w: width * 0.75,
      h: height * 0.7,
    };

    const endDisc = {
      x: width * 0.5,
      y: height * 0.95,
      w: 0,
      h: 0,
    };

    const totalDiscs = 100;
    let prevBottom = height;
    let clip = {};

    for (let i = 0; i < totalDiscs; i++) {
      const p = i / totalDiscs;
      const disc = tweenDisc({ p }, startDisc, endDisc);
      const bottom = disc.y + disc.h;

      if (bottom <= prevBottom) {
        clip = {
          disc: { ...disc },
          i,
        };
      }

      prevBottom = bottom;
      discs.push(disc);
    }

    const clipPath = new Path2D();
    clipPath.ellipse(
      clip.disc.x,
      clip.disc.y,
      clip.disc.w,
      clip.disc.h,
      0,
      0,
      Math.PI * 2
    );
    clipPath.rect(
      clip.disc.x - clip.disc.w,
      0,
      clip.disc.w * 2,
      clip.disc.y
    );

    clip.path = clipPath;

    stateRef.current.discs = discs;
    stateRef.current.clip = clip;
    stateRef.current.startDisc = startDisc;
    stateRef.current.endDisc = endDisc;
  }, []);

  const setLines = useCallback(() => {
    const { rect, discs, clip } = stateRef.current;
    if (!rect || !discs.length) return;

    const { width, height } = rect;
    const lines = [];
    const totalLines = 100;
    const linesAngle = (Math.PI * 2) / totalLines;

    for (let i = 0; i < totalLines; i++) {
      lines.push([]);
    }

    discs.forEach((disc) => {
      for (let i = 0; i < totalLines; i++) {
        const angle = i * linesAngle;
        const p = {
          x: disc.x + Math.cos(angle) * disc.w,
          y: disc.y + Math.sin(angle) * disc.h,
        };
        lines[i].push(p);
      }
    });

    const linesCanvas = new OffscreenCanvas(width, height);
    const ctx = linesCanvas.getContext('2d');

    lines.forEach((line) => {
      ctx.save();
      let lineIsIn = false;

      line.forEach((p1, j) => {
        if (j === 0) return;

        const p0 = line[j - 1];

        if (
          !lineIsIn &&
          (ctx.isPointInPath(clip.path, p1.x, p1.y) ||
            ctx.isPointInStroke(clip.path, p1.x, p1.y))
        ) {
          lineIsIn = true;
        } else if (lineIsIn) {
          ctx.clip(clip.path);
        }

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
      });

      ctx.restore();
    });

    stateRef.current.lines = lines;
    stateRef.current.linesCanvas = linesCanvas;
  }, []);

  const setParticles = useCallback(() => {
    const { rect, clip } = stateRef.current;
    if (!rect || !clip.disc) return;

    const { width, height } = rect;
    const particles = [];

    const particleArea = {
      sw: clip.disc.w * 0.5,
      ew: clip.disc.w * 2,
      h: height * 0.85,
    };

    particleArea.sx = (width - particleArea.sw) / 2;
    particleArea.ex = (width - particleArea.ew) / 2;

    const totalParticles = 100;

    for (let i = 0; i < totalParticles; i++) {
      const particle = initParticle(true, particleArea);
      particles.push(particle);
    }

    stateRef.current.particles = particles;
    stateRef.current.particleArea = particleArea;
  }, []);

  const moveDiscs = useCallback(() => {
    const { discs, startDisc, endDisc } = stateRef.current;

    discs.forEach((disc) => {
      disc.p = (disc.p + 0.001) % 1;
      tweenDisc(disc, startDisc, endDisc);
    });
  }, []);

  const moveParticles = useCallback(() => {
    const { particles, particleArea } = stateRef.current;

    particles.forEach((particle) => {
      particle.p = 1 - particle.y / particleArea.h;
      particle.x = particle.sx + particle.dx * particle.p;
      particle.y -= particle.vy;

      if (particle.y < 0) {
        const newParticle = initParticle(false, particleArea);
        Object.assign(particle, newParticle);
      }
    });
  }, []);

  const drawDiscs = useCallback((ctx) => {
    const { discs, startDisc, clip } = stateRef.current;

    ctx.strokeStyle = '#444';
    ctx.lineWidth = 2;

    // Outer disc
    ctx.beginPath();
    ctx.ellipse(
      startDisc.x,
      startDisc.y,
      startDisc.w,
      startDisc.h,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.closePath();

    // Inner discs
    discs.forEach((disc, i) => {
      if (i % 5 !== 0) return;

      if (disc.w < clip.disc.w - 5) {
        ctx.save();
        ctx.clip(clip.path);
      }

      ctx.beginPath();
      ctx.ellipse(disc.x, disc.y, disc.w, disc.h, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.closePath();

      if (disc.w < clip.disc.w - 5) {
        ctx.restore();
      }
    });
  }, []);

  const drawLines = useCallback((ctx) => {
    const { linesCanvas } = stateRef.current;
    if (linesCanvas) {
      ctx.drawImage(linesCanvas, 0, 0);
    }
  }, []);

  const drawParticles = useCallback((ctx) => {
    const { particles, clip } = stateRef.current;

    ctx.save();
    ctx.clip(clip.path);

    particles.forEach((particle) => {
      ctx.fillStyle = particle.c;
      ctx.beginPath();
      ctx.rect(particle.x, particle.y, particle.r, particle.r);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }, []);

  const tick = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const { render } = stateRef.current;
    if (!render) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(render.dpi, render.dpi);

    moveDiscs();
    moveParticles();
    drawDiscs(ctx);
    drawLines(ctx);
    drawParticles(ctx);

    ctx.restore();

    animationRef.current = requestAnimationFrame(tick);
  }, [moveDiscs, moveParticles, drawDiscs, drawLines, drawParticles]);

  useEffect(() => {
    setSize();
    setDiscs();
    setLines();
    setParticles();

    animationRef.current = requestAnimationFrame(tick);

    const handleResize = () => {
      setSize();
      setDiscs();
      setLines();
      setParticles();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [setSize, setDiscs, setLines, setParticles, tick]);

  return (
    <div className="relative w-full min-h-[620px] h-screen bg-[#141414] overflow-hidden">
      <div ref={containerRef} className="absolute top-0 left-0 w-full h-full">
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Aura gradient */}
        <div
          className="absolute left-1/2 w-[30%] h-[140%] -top-[71.5%] rounded-b-full opacity-75 z-[3]"
          style={{
            background:
              'linear-gradient(20deg, #00f8f1, #ffbd1e20 16.5%, #fe848f 33%, #fe848f20 49.5%, #00f8f1 66%, #00f8f160 85.5%, #ffbd1e 100%) 0 100% / 100% 200%',
            filter: 'blur(50px)',
            mixBlendMode: 'plus-lighter',
            transform: 'translate3d(-50%, 0, 0)',
            animation: 'auraGlow 5s infinite linear',
          }}
        />

        {/* Overlay scanlines */}
        <div
          className="absolute top-0 left-0 w-full h-full z-10 opacity-50"
          style={{
            background:
              'repeating-linear-gradient(transparent, transparent 1px, white 1px, white 2px)',
            mixBlendMode: 'overlay',
          }}
        />

        {/* Outer vignette */}
        <div
          className="absolute top-1/2 left-1/2 w-[150%] h-[140%] z-[2]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 55%, transparent 10%, black 50%)',
            transform: 'translate3d(-50%, -50%, 0)',
          }}
        />

        {/* Purple glow */}
        <div
          className="absolute top-1/2 left-1/2 w-full h-full z-[5]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 75%, #a900ff 20%, transparent 75%)',
            mixBlendMode: 'overlay',
            transform: 'translate3d(-50%, -50%, 0)',
          }}
        />
      </div>

      <style jsx>{`
        @keyframes auraGlow {
          0% {
            background-position: 0 100%;
          }
          100% {
            background-position: 0 300%;
          }
        }
      `}</style>
    </div>
  );
};

export default BlackHole;
