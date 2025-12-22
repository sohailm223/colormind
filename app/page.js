"use client";

import Link from "next/link";
import { Image as ImageIcon, Maximize2 } from "lucide-react";
import BlackHole from "./components/MainBanner";

export default function Home() {
  return (
    <main className="min-h-screen bg-black overflow-hidden">
      {/* HERO */}
      <div className="relative w-full h-screen bg-[#0a0a0f] overflow-hidden">

        {/* Subtle Grid + Glow Background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at center, rgba(139,92,246,.25), transparent 60%),
              repeating-linear-gradient(
                45deg,
                rgba(255,255,255,.03),
                rgba(255,255,255,.03) 1px,
                transparent 1px,
                transparent 24px
              )
            `,
          }}
        />

        {/* Animated Background */}
        <div className="absolute inset-0">
          <BlackHole />
        </div>

        {/* CONTENT */}
        <div className="relative z-10 flex items-center justify-center h-full px-4 pt-24">
          <div className="max-w-2xl w-full rounded-3xl bg-[#0f0f14]/50 backdrop-blur-xl  shadow-[0_0_80px_rgba(139,92,246,0.2)] p-12 text-center animate-fade-in">

            {/* Title */}
            <h1 className="text-5xl md:text-6xl font-bold font-heading text-white mb-6">
              Coming Soon
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-gray-400 mb-12 leading-relaxed">
             We&apos;re building something amazing.  
              The ultimate creative toolkit with AI-powered tools for designers and developers.
            </p>

            {/* Tools */}
            <div className="mb-12">
              <h2 className="text-xl font-semibold text-gray-300 mb-6">
                Available Tools Now
              </h2>

              <div className="grid md:grid-cols-2 gap-5">
                {/* Image Optimizer */}
                <Link
                  href="/tools/image-optimizer"
                  className="group rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 to-transparent p-6 hover:border-indigo-400 hover:shadow-[0_0_35px_rgba(99,102,241,0.35)] transition-all"
                >
                  <div className="flex justify-center mb-4">
                    <div className="bg-indigo-600/90 p-3 rounded-full">
                      <ImageIcon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Image Optimizer
                  </h3>
                  <p className="text-sm text-gray-400">
                    Compress images without losing quality
                  </p>
                </Link>

                {/* Image Resizer */}
                <Link
                  href="/tools/image-resizer"
                  className="group rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-transparent p-6 hover:border-purple-400 hover:shadow-[0_0_35px_rgba(168,85,247,0.35)] transition-all"
                >
                  <div className="flex justify-center mb-4">
                    <div className="bg-purple-600/90 p-3 rounded-full">
                      <Maximize2 className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Image Resizer
                  </h3>
                  <p className="text-sm text-gray-400">
                    Resize images to any dimension easily
                  </p>
                </Link>
              </div>
            </div>

            {/* CTA */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-full font-medium shadow-[0_0_40px_rgba(139,92,246,0.6)]">
              More tools launching soon 🚀
            </div>
          </div>
        </div>

        {/* Fade Animation */}
        <style jsx>{`
          @keyframes fade-in {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-fade-in {
            animation: fade-in 0.6s ease-out;
          }
        `}</style>
      </div>
    </main>
  );
}
