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

      // Create multiple gradient blobs that move
      const blob1X = width * 0.3 + Math.sin(time) * 150;
      const blob1Y = height * 0.4 + Math.cos(time * 0.8) * 100;
      
      const blob2X = width * 0.7 + Math.sin(time * 1.2) * 120;
      const blob2Y = height * 0.6 + Math.cos(time * 0.6) * 130;
      
      const blob3X = width * 0.5 + Math.sin(time * 0.7) * 100;
      const blob3Y = height * 0.3 + Math.cos(time * 1.1) * 110;

      const blob4X = width * 0.6 + Math.sin(time * 0.9) * 140;
      const blob4Y = height * 0.7 + Math.cos(time * 0.5) * 90;

      // Draw blobs with blur effect
      ctx.filter = 'blur(80px)';
      
      // Purple blob
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = createGradient(
        blob1X, blob1Y, 400,
        'rgba(147, 51, 234, 0.8)',
        'rgba(147, 51, 234, 0)'
      );
      ctx.fillRect(0, 0, width, height);

      // Blue blob
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = createGradient(
        blob2X, blob2Y, 380,
        'rgba(59, 130, 246, 0.7)',
        'rgba(59, 130, 246, 0)'
      );
      ctx.fillRect(0, 0, width, height);

      // Pink blob
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = createGradient(
        blob3X, blob3Y, 350,
        'rgba(236, 72, 153, 0.6)',
        'rgba(236, 72, 153, 0)'
      );
      ctx.fillRect(0, 0, width, height);

      // Cyan blob
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = createGradient(
        blob4X, blob4Y, 370,
        'rgba(34, 211, 238, 0.6)',
        'rgba(34, 211, 238, 0)'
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
            radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 50% 80%, rgba(168, 85, 247, 0.1) 0%, transparent 60%)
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

      {/* Vignette */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.6) 100%)',
        }}
      />
    </div>
  );
};

export default GradientBackground;