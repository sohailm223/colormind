"use client";


import GradientBackground from "@/app/components/BgGlow";
import ImageOptimize from "@/app/components/ImageOptimizer";

export default function ImageOptimizer() {
 
  return (
    <><GradientBackground />
    <div className="min-h-screen relative z-4  white px-4 py-24 pt-32">
      
      <div class="text-center mt-10">
  <h1 class="text-4xl md:text-6xl font-extrabold 
             bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-400 
             text-transparent bg-clip-text drop-shadow-[0_0_25px_rgba(255,180,255,0.2)]">
    ColorMind Pixel Studio
  </h1>

  <p class="mt-3 text-lg md:text-xl text-purple-200 
            font-light tracking-wide drop-shadow-[0_0_8px_rgba(255,255,255,0.15)]">
    Intelligent image compression • Zero quality loss • Faster web performance
  </p>
</div>

      <ImageOptimize />

    </div>
    </>
  );
}
