"use client";
import Image from "next/image";
import Link from "next/link";
import AHoleReactComponent from "./components/MainBanner";
import BlackHole from "./components/MainBanner";

export default function Home() {
  return (
    <>
    
    <main className="flex flex-col items-center justify-center min-h-screen bg-black ">
       <div className="relative w-full min-h-[620px] h-screen bg-[#141414] overflow-hidden">
      <div  className="absolute top-0 left-0 w-full h-full">
       <BlackHole />

        {/* Content Banner */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 text-center w-full max-w-5xl px-6">
          <div className="space-y-6">
            {/* Main Heading */}
            <h1 
              className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight"
              style={{
                background: 'linear-gradient(135deg, #00f8f1 0%, #ffbd1e 35%, #fe848f 65%, #a900ff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 0 80px rgba(169, 0, 255, 0.5)',
                animation: 'titlePulse 3s ease-in-out infinite'
              }}
            >
              The Ultimate
              <br />
              Creative Toolkit
            </h1>

            {/* Subheading */}
            <p className="text-lg md:text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed font-light">
              AI-powered tools for <span className="text-[#00f8f1] font-medium">image optimization</span>, <span className="text-[#ffbd1e] font-medium">color generation</span>, <span className="text-[#fe848f] font-medium">branding</span>, <span className="text-[#a900ff] font-medium">SEO metadata</span>, conversions, and developer workflows — all in one powerful platform.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button 
                className="group relative px-8 py-4 bg-gradient-to-r from-[#00f8f1] to-[#a900ff] rounded-full text-black font-semibold text-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(169,0,255,0.6)]"
              >
                <span className="relative z-10">Start for Free →</span>
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
              </button>
              
              <button 
                className="group px-8 py-4 border-2 border-gray-500 rounded-full text-white font-semibold text-lg transition-all duration-300 hover:border-[#00f8f1] hover:shadow-[0_0_20px_rgba(0,248,241,0.4)] hover:scale-105"
              >
                Explore All Tools →
              </button>
            </div>
          </div>
        </div>
        </div>
        </div>

      
   
      <Link href="/image-optimizer">
        <button className="group relative px-8 py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full font-bold text-white text-lg overflow-hidden transition-all duration-300 hover:scale-110 hover:shadow-[0_0_40px_rgba(168,85,247,0.6)] active:scale-95">
          <span className="relative z-10">Start Optimizing</span>
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300 -z-10"></div>
        </button>
      </Link>

      {/* Info Section */}
      <div className="max-w-4xl mx-auto text-center space-y-8 mt-8">
        <div className="text-gray-300">
          <h2 className="text-3xl font-bold text-white mb-4">Why Optimize Your Images?</h2>
          <p className="text-lg leading-relaxed">
            Large image files slow down your website, hurt SEO rankings, and frustrate visitors. 
            ColorMind compresses your images up to 80% while maintaining crystal-clear quality.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 text-left">
          <div className="bg-gradient-to-br from-purple-900/20 to-purple-900/5 border border-purple-500/20 rounded-xl p-6 hover:border-purple-500/40 transition-all">
            <div className="text-4xl mb-3">⚡</div>
            <h3 className="text-xl font-semibold text-white mb-2">Faster Loading</h3>
            <p className="text-gray-400">Reduce page load times by up to 70% with optimized images</p>
          </div>

          <div className="bg-gradient-to-br from-pink-900/20 to-pink-900/5 border border-pink-500/20 rounded-xl p-6 hover:border-pink-500/40 transition-all">
            <div className="text-4xl mb-3">🎯</div>
            <h3 className="text-xl font-semibold text-white mb-2">Better SEO</h3>
            <p className="text-gray-400">Google rewards fast websites with higher search rankings</p>
          </div>

          <div className="bg-gradient-to-br from-orange-900/20 to-orange-900/5 border border-orange-500/20 rounded-xl p-6 hover:border-orange-500/40 transition-all">
            <div className="text-4xl mb-3">💾</div>
            <h3 className="text-xl font-semibold text-white mb-2">Save Bandwidth</h3>
            <p className="text-gray-400">Lower hosting costs and improve mobile user experience</p>
          </div>
        </div>

        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-8">
          <h3 className="text-2xl font-bold text-white mb-4">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3">1</div>
              <h4 className="font-semibold text-white mb-2">Upload</h4>
              <p className="text-gray-400 text-sm">Drop your image or click to browse</p>
            </div>
            <div>
              <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3">2</div>
              <h4 className="font-semibold text-white mb-2">Optimize</h4>
              <p className="text-gray-400 text-sm">Our AI compresses without quality loss</p>
            </div>
            <div>
              <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3">3</div>
              <h4 className="font-semibold text-white mb-2">Download</h4>
              <p className="text-gray-400 text-sm">Get your optimized image instantly</p>
            </div>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}