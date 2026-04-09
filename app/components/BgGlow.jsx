import React, { useEffect, useRef } from 'react';

const GradientBackground = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let time = 0;

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    const createGradient = (x, y, radius, color1, color2) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, color1);
      gradient.addColorStop(1, color2);
      return gradient;
    };

    const animate = () => {
      time += 0.003;
      
      const width = canvas.width;
      const height = canvas.height;

      // Clear canvas
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, width, height);

      // Center-weighted blobs to avoid left/right edge shading
      const blob1X = width * 0.5 + Math.sin(time) * 120;
      const blob1Y = height * 0.2 + Math.cos(time * 0.8) * 90;
      
      const blob2X = width * 0.5 + Math.sin(time * 1.2) * 100;
      const blob2Y = height * 0.55 + Math.cos(time * 0.6) * 110;
      
      const blob3X = width * 0.5 + Math.sin(time * 0.7) * 90;
      const blob3Y = height * 0.85 + Math.cos(time * 1.1) * 80;

      // Draw blobs with blur effect
      ctx.filter = 'blur(80px)';
      
      // Deep blue blob
      ctx.globalAlpha = 0.38;
      ctx.fillStyle = createGradient(
        blob1X, blob1Y, 400,
        'rgba(37, 99, 235, 0.75)',
        'rgba(37, 99, 235, 0)'
      );
      ctx.fillRect(0, 0, width, height);

      // Primary blue blob
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = createGradient(
        blob2X, blob2Y, 380,
        'rgba(59, 130, 246, 0.7)',
        'rgba(59, 130, 246, 0)'
      );
      ctx.fillRect(0, 0, width, height);

      // Soft accent blue blob
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = createGradient(
        blob3X, blob3Y, 350,
        'rgba(96, 165, 250, 0.55)',
        'rgba(96, 165, 250, 0)'
      );
      ctx.fillRect(0, 0, width, height);

      ctx.filter = 'none';
      ctx.globalAlpha = 1;

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', setCanvasSize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="z-0 w-screen h-screen fixed left-0 top-0 bg-black overflow-hidden">
      {/* Canvas for animated gradient blobs */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0"
        style={{ mixBlendMode: 'screen' }}
      />
      
      {/* Additional CSS gradient overlay for depth */}
      <div 
        className="absolute inset-0 opacity-60"
        style={{
          background: `
            radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.22) 0%, transparent 48%),
            radial-gradient(circle at 50% 65%, rgba(37, 99, 235, 0.16) 0%, transparent 52%),
            radial-gradient(circle at 50% 100%, rgba(96, 165, 250, 0.11) 0%, transparent 56%)
          `,
          mixBlendMode: 'screen'
        }}
      />

      {/* Noise texture */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 300 300' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          mixBlendMode: 'overlay'
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/25" />
    </div>
  );
};

export default GradientBackground;
