"use client";

import GradientBackground from "@/app/components/BgGlow";
import ImageOptimize from "@/app/components/ImageOptimizer";

export default function ImageOptimizer() {
  return (
    <>
      <GradientBackground />
      <div className="min-h-screen bg-default text-white relative p-4 pt-32">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mt-10">
            <h1 className="text-5xl md:text-6xl mb-2 font-heading font-light leading-relaxed">
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                ColorMind Pixel
              </span>{" "}
              <span className="text-white font-medium">Studio</span>
            </h1>

            <p className=" text-md text-gray-100 max-w-3xl mx-auto leading-relaxed">
              Intelligent image compression • Zero quality loss • Faster web
              performance
            </p>
          </div>

          <ImageOptimize />
        </div>
      </div>
    </>
  );
}
