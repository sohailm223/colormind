import { 
  Maximize2, 
  Minimize2, 
  RotateCw, 
  Download, 
  Palette, 
  Layers, 
  Zap, 
  Shield,
  Sparkles,
  Image as ImageIcon,
  Move,
  Package,
  Gauge,
  Lock,
  ChevronDown
} from "lucide-react";
import { useState } from "react";

export default function ImageResizerInfo() {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };
  return (
    <section className="relative mt-32">
      {/* Ambient Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl"></div>
        <div className="absolute bottom-8 left-1/2 h-80 w-[30rem] -translate-x-1/2 rounded-full bg-blue-400/10 blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-20">

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {[
            { label: "File Formats", value: "4+", icon: ImageIcon },
            { label: "Speed", value: "Instant", icon: Zap },
            { label: "Quality Loss", value: "0%", icon: Gauge },
            { label: "Privacy", value: "100%", icon: Lock }
          ].map((stat, i) => (
            <div 
              key={i}
              className="bg-gray-900/40 border border-gray-700/30 rounded-xl p-4 text-center hover:border-blue-500/50 transition-all"
            >
              <stat.icon className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-slate-950 mb-1">{stat.value}</div>
              <div className="text-xs text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Main Features - Simple List */}
        <div className="mb-20">
          <h3 className="text-3xl font-bold text-center text-slate-950 mb-3">
            Everything You Need
          </h3>
          <p className="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
            Professional image resizing with zero quality loss
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {[
              { icon: Layers, title: "Bulk Processing", desc: "Resize multiple images and download as ZIP" },
              { icon: Maximize2, title: "Auto Fill & Fit", desc: "Smart algorithms for perfect sizing" },
              { icon: RotateCw, title: "Quick Rotate", desc: "90° rotation with one click" },
              { icon: Move, title: "Drag Position", desc: "Precise image placement control" },
              { icon: Palette, title: "Custom BG", desc: "Any background color you need" },
              { icon: Package, title: "10+ Presets", desc: "Instagram, YouTube, Facebook, Twitter" },
              { icon: Gauge, title: "Zoom Control", desc: "Scale from 30% to 300%" },
              { icon: Download, title: "Multiple Formats", desc: "PNG, JPG, JPEG, WebP export" },
              { icon: Shield, title: "100% Private", desc: "All processing in your browser" }
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 bg-gray-900/30 border border-gray-700/30 rounded-lg p-4 hover:border-blue-500/40 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h4 className="text-slate-950 font-semibold text-sm mb-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SEO Content - Streamlined */}
        <div className="max-w-4xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-slate-950 mb-6 text-center">
            Professional Image Resizing Made Simple
          </h3>
          
          <div className="space-y-4 text-gray-300 leading-relaxed">
            <p>
              <strong className="text-slate-950">ColorMind Image Resizer</strong> is a powerful, browser-based tool designed for creators, marketers, and businesses who need pixel-perfect image resizing without quality loss. whether you&apos;re preparing visuals for Instagram stories, YouTube thumbnails, Facebook covers, or custom web graphics, our tool provides professional-grade results instantly.
            </p>
            
            <p>
              Unlike traditional image editors that require downloads and complex workflows, ColorMind processes everything locally in your browser. This means <strong className="text-slate-950">faster performance, complete privacy, and zero server uploads</strong>. Your images stay on your device from start to finish.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mt-8 mb-8">
              <div className="text-center">
                <div className="text-3xl mb-2">⚡</div>
                <div className="text-slate-950 font-semibold mb-1">No Software Needed</div>
                <div className="text-sm text-gray-400">Works instantly in your browser</div>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">🔒</div>
                <div className="text-slate-950 font-semibold mb-1">100% Private</div>
                <div className="text-sm text-gray-400">Zero server uploads or storage</div>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">🎯</div>
                <div className="text-slate-950 font-semibold mb-1">Social Ready</div>
                <div className="text-sm text-gray-400">Presets for all major platforms</div>
              </div>
            </div>

            <p>
              Designed for social media managers, content creators, e-commerce sellers, web designers, and digital marketers who need to resize multiple images quickly without sacrificing quality. Our intelligent canvas system maintains aspect ratios while giving you full control over cropping, positioning, and background colors.
            </p>
          </div>
        </div>

        {/* FAQ Section - Compact */}
        <div className="max-w-4xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-slate-950 mb-8 text-center">
            Frequently Asked Questions
          </h3>

          <div className="space-y-3">
            {[
              {
                q: "Is this tool free?",
                a: "Yes! 100% free with no watermarks or signup. Resize unlimited images."
              },
              {
                q: "Are my images uploaded?",
                a: "No. All processing happens locally in your browser. Your images never leave your device."
              },
              {
                q: "Can I resize multiple images?",
                a: "Yes! Upload as many as you need and download everything as a ZIP file."
              },
              {
                q: "Will quality be reduced?",
                a: "No. Export in high-quality PNG, JPG (95%), or WebP without visible quality loss."
              },
              {
                q: "What formats are supported?",
                a: "JPG, JPEG, PNG, and WebP for both input and output."
              },
              {
                q: "Can I use custom dimensions?",
                a: "Yes! Enter any width and height, or use our platform presets."
              }
            ].map((faq, i) => (
              <div
                key={i}
                className="bg-gray-900/30 border border-gray-700/30 rounded-lg overflow-hidden hover:border-blue-500/30 transition-all"
              >
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <h4 className="text-slate-950 font-semibold text-sm pr-4">
                    {faq.q}
                  </h4>
                  <ChevronDown 
                    className={`w-5 h-5 text-blue-400 flex-shrink-0 transition-transform duration-300 ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div 
                  className={`overflow-hidden transition-all duration-300 ${
                    openFaq === i ? 'max-h-40' : 'max-h-0'
                  }`}
                >
                  <p className="text-gray-400 text-sm leading-relaxed px-4 pb-4">
                    {faq.a}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Simple CTA */}
        <div className="text-center">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-slate-950 font-semibold rounded-xl transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
          >
            Start Resizing Now →
          </button>
          <p className="text-gray-500 text-sm mt-4">
            No signup required • 100% free • Privacy first
          </p>
        </div>

      </div>
    </section>
  );
}


