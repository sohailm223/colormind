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

              <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-12 text-center animate-fade-in">
        {/* Main Heading */}
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Coming Soon
        </h1>
        
        {/* Subtitle */}
        <p className="text-xl text-gray-600 mb-12 leading-relaxed">
          We're building something amazing. The ultimate creative toolkit with AI-powered tools for designers and developers.
        </p>

        {/* Available Tools Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Available Tools Now
          </h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            {/* Image Optimizer Tool */}
            <Link 
              href="/tools/image-optimizer"
              className="group bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-xl p-6 hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              <div className="flex items-center justify-center mb-4">
                <div className="bg-indigo-600 p-3 rounded-full group-hover:bg-indigo-700 transition-colors">
                  <Image className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Image Optimizer
              </h3>
              <p className="text-sm text-gray-600">
                Compress and optimize images without losing quality
              </p>
            </Link>

            {/* Image Resizer Tool */}
            <Link 
              href="/tools/image-resizer"
              className="group bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6 hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              <div className="flex items-center justify-center mb-4">
                <div className="bg-purple-600 p-3 rounded-full group-hover:bg-purple-700 transition-colors">
                  <Maximize2 className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Image Resizer
              </h3>
              <p className="text-sm text-gray-600">
                Resize images to any dimension quickly and easily
              </p>
            </Link>
          </div>
        </div>

        {/* Coming Soon Badge */}
        <div className="inline-block bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-full font-medium shadow-lg">
          More tools launching soon
        </div>
      </div>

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
        </div>

      
   
      {/* <Link href="/image-optimizer">
        <button className="group relative px-8 py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full font-bold text-white text-lg overflow-hidden transition-all duration-300 hover:scale-110 hover:shadow-[0_0_40px_rgba(168,85,247,0.6)] active:scale-95">
          <span className="relative z-10">Start Optimizing</span>
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300 -z-10"></div>
        </button>
      </Link> */}

      {/* Info Section */}
      {/* <div className="max-w-4xl mx-auto text-center space-y-8 mt-8">
        <div className="text-gray-300">
          <h2 className="text-3xl font-bold text-white mb-4">Why Optimize Your Images?</h2>
          <p className="text-lg leading-relaxed">
            Large image files slow down your website, hurt SEO rankings, and frustrate visitors. 
            ColorMind compresses your images up to 80% while maintaining crystal-clear quality.
          </p>
        </div> */}
{/* 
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
      </div> */}
    </main>
    </>
  );
}