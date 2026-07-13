'use client'
import React, { useState, useEffect } from 'react';
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import {
  Copy,
  RefreshCw,
  Check,
  Eye,
  EyeOff,
  Shield,
  Mail,
  Wifi,
  Code,
  Lock,
  Sparkles,
  Info,
  Star
} from 'lucide-react';
import InternalToolsLinks from "@/components/InternalToolsLinks";
import ToolPageHeader from "@/components/tools/ToolPageHeader";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

const PRESETS = {
  banking: { label: 'Banking', length: 20, symbols: true, numbers: true, uppercase: true, icon: Shield, color: 'from-primary to-primary/75' },
  email: { label: 'Email', length: 16, symbols: true, numbers: true, uppercase: true, icon: Mail, color: 'from-primary to-primary/75' },
  wifi: { label: 'Wi-Fi', length: 24, symbols: false, numbers: true, uppercase: false, icon: Wifi, color: 'from-primary to-primary/75' },
  developer: { label: 'Developer', length: 32, symbols: true, numbers: true, uppercase: true, icon: Code, color: 'from-primary to-primary/75' },
  social: { label: 'Social', length: 14, symbols: false, numbers: true, uppercase: false, icon: Lock, color: 'from-primary to-primary/75' },
};

const PASSWORD_FEATURES = [
  ["Local Generation", "Passwords are generated in your browser.", Lock],
  ["Quick Presets", "Use rules for banking, email, Wi-Fi, and more.", Sparkles],
  ["Strength Meter", "See entropy and crack-time feedback instantly.", Shield],
  ["One-Click Copy", "Copy securely into your password manager.", Copy],
];

const secureRandom = (max) => {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
};

const crackTime = (entropy) => {
  const seconds = Math.pow(2, entropy) / 1e9;
  if (seconds < 60) return '< 1 minute';
  if (seconds < 3600) return '< 1 hour';
  if (seconds < 86400) return '< 1 day';
  if (seconds < 31536000) return '< 1 year';
  return 'Centuries+';
};

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [symbols, setSymbols] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [password, setPassword] = useState('');
  const [masked, setMasked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [activePreset, setActivePreset] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => generate(), []);

  const generate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      let chars = 'abcdefghijklmnopqrstuvwxyz';
      if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (numbers) chars += '0123456789';
      if (symbols) chars += '!@#$%^&*()_+{}[]<>?';

      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars[secureRandom(chars.length)];
      }
      setPassword(result);
      setIsGenerating(false);
    }, 300);
  };

  const applyPreset = (key) => {
    const p = PRESETS[key];
    setActivePreset(key);
    setLength(p.length);
    setSymbols(p.symbols);
    setNumbers(p.numbers);
    setUppercase(p.uppercase);
    setTimeout(generate, 100);
  };

  const copy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setShowToast(true);
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setShowToast(false), 3000);
  };

  const entropy = password ? Math.round(password.length * Math.log2(94)) : 0;
  const strengthPct = Math.min(entropy / 120, 1) * 100;
  const strengthLabel = entropy < 40 ? 'Weak' : entropy < 70 ? 'Good' : 'Strong';
  const strengthColor = entropy < 40 ? 'bg-red-500' : entropy < 70 ? 'bg-yellow-500' : 'bg-green-500';
  const strengthGlow = entropy < 40 ? 'shadow-red-500/50' : entropy < 70 ? 'shadow-yellow-500/50' : 'shadow-green-500/50';

  return (
     <div className="relative min-h-screen overflow-hidden bg-[#f6f3ee] pb-20 pt-12 text-slate-950 md:pt-16">
    <div className="relative min-h-screen overflow-hidden bg-[#f6f3ee] pb-20 text-slate-950">
      {false && (
      <ToolPageHeader
        icon={Lock}
        label="Password Generator"
        title="Generate Secure Passwords"
        description="Create strong passwords with custom rules and instant copy."
        meta={
          <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600">
            Browser generated
          </span>
        }
        action={
          password ? (
            <span className={`inline-flex rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold ${strengthColor.replace("bg-", "text-")}`}>
              {strengthLabel} / {entropy} bits
            </span>
          ) : null
        }
      />
      )}
      

      <div className="relative z-10 mx-auto grid max-w-7xl items-start gap-6 px-4 py-12 md:px-6 md:py-16 lg:grid-cols-[40%_60%]">
        <div className="py-2 md:pr-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
            <Lock className="h-3.5 w-3.5" />
            Browser-first password generator
          </div>
          <h1 className="mt-6 max-w-2xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
            Generate passwords without second guessing.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
            Create strong passwords with custom rules, instant copy, presets, and local browser generation.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Local", "Strong bits", "Presets", "Instant copy", "Private"].map((item) => (
              <span key={item} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                <Check className="h-3.5 w-3.5 text-primary" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="w-full">
          {/* Main Container */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
            
            {/* Password Display Section */}
            <div className="border-b border-slate-200 bg-gradient-to-br from-primary/10 to-white p-6 md:p-8">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  Your Secure Password
                </label>
                {password && (
                  <div className={`px-4 py-1.5 rounded-full text-xs font-bold ${strengthColor} ${strengthGlow} shadow-lg`}>
                    {strengthLabel}
                  </div>
                )}
              </div>
              
              <div className="relative group">
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 to-primary/10 blur-xl transition-opacity ${password ? 'opacity-100' : 'opacity-0'}`} />
                <div className="relative bg-slate-100 backdrop-blur-sm border-2 border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 group-hover:border-slate-200">
                  <div className="p-6">
                    <div className={`font-default text-2xl md:text-3xl text-slate-950 tracking-wider break-all leading-relaxed min-h-[80px] flex items-center ${isGenerating ? 'animate-pulse' : ''}`}>
                      {password ? (masked ? '•'.repeat(password.length) : password) : 'Click generate to create password...'}
                    </div>
                  </div>
                  
                  <div className="flex border-t border-slate-200 bg-slate-50">
                    <button
                      onClick={() => setMasked(!masked)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-4 text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-all"
                    >
                      {masked ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                      <span className="text-sm font-medium hidden md:inline">{masked ? 'Show' : 'Hide'}</span>
                    </button>
                    <div className="w-px bg-slate-100" />
                    <button
                      onClick={copy}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-4 text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-all"
                    >
                      {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                      <span className="text-sm font-medium hidden md:inline">{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Strength Meter */}
              {password && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-slate-500">Security Level</span>
                    <span className="text-xs text-slate-500">{entropy} bits · {crackTime(entropy)}</span>
                  </div>
                  <div className="relative h-2 bg-slate-50 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strengthColor} transition-all duration-700 ease-out`}
                      style={{ width: `${strengthPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Controls Section */}
            <div className="p-6 md:p-8">
              
              {/* Quick Presets */}
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Quick Presets
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {Object.entries(PRESETS).map(([key, preset]) => {
                    const Icon = preset.icon;
                    return (
                      <button
                        key={key}
                        onClick={() => applyPreset(key)}
                        className={`group relative p-5 rounded-2xl border-2 transition-all duration-300 ${
                          activePreset === key
                            ? 'border-primary/30 bg-primary/10 scale-105'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-200 hover:bg-slate-100 hover:scale-105'
                        }`}
                      >
                        <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${preset.color} flex items-center justify-center shadow-lg transition-transform group-hover:rotate-12`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-sm font-semibold text-slate-700 group-hover:text-slate-950 transition-colors">
                          {preset.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Length Slider */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-semibold text-slate-700">Password Length</label>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-slate-950">{length}</span>
                    <span className="text-sm text-gray-500">characters</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="8"
                  max="40"
                  value={length}
                  onChange={(e) => setLength(+e.target.value)}
                  className="w-full h-3 bg-slate-100 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, var(--brand-primary) 0%, var(--brand-primary) ${((length - 8) / 32) * 100}%, rgba(15,23,42,0.08) ${((length - 8) / 32) * 100}%, rgba(15,23,42,0.08) 100%)`
                  }}
                />
                <div className="flex justify-between mt-2 text-xs text-gray-500">
                  <span>Short (8)</span>
                  <span>Medium (24)</span>
                  <span>Long (40)</span>
                </div>
              </div>

              {/* Character Options */}
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Include Characters</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { label: 'Uppercase (A-Z)', checked: uppercase, setter: setUppercase, example: 'ABC' },
                    { label: 'Numbers (0-9)', checked: numbers, setter: setNumbers, example: '123' },
                    { label: 'Symbols (!@#)', checked: symbols, setter: setSymbols, example: '!@#' },
                  ].map((option) => (
                    <label
                      key={option.label}
                      className={`relative flex items-center justify-between p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                        option.checked
                          ? 'border-primary/50 bg-primary/10'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-950 mb-1">{option.label}</p>
                        <p className="text-xs text-gray-500 font-default">{option.example}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={option.checked}
                        onChange={() => option.setter(!option.checked)}
                        className="w-6 h-6 rounded-lg bg-slate-100 border-2 border-slate-200 text-primary focus:ring-2 focus:ring-primary/40 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={generate}
                disabled={isGenerating}
                className="w-full group relative px-8 py-5 bg-primary text-white rounded-2xl font-bold text-lg transition-all duration-300 hover:bg-primary/90 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                <span className="relative flex items-center justify-center gap-3">
                  <RefreshCw className={`w-6 h-6 ${isGenerating ? 'animate-spin' : ''}`} />
                  {isGenerating ? 'Generating...' : 'Generate Password'}
                </span>
              </button>

              {/* Info Box */}
              <div className="mt-6 flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-2xl">
                <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="text-primary font-semibold mb-1">100% Private & Secure</p>
                  <p className="text-slate-600 leading-relaxed">
                    All passwords are generated locally in your browser. No data is ever stored or transmitted to any server.
                  </p>
                </div>
              </div>
            </div>
          </div>

         
      </div>
      </div>

      <section className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-white/70 p-5">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                Password workflow
              </p>
              <h2 className="mt-2 text-2xl font-medium text-slate-950">
                Pick rules, generate, copy, save.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-600">
              Built for strong account credentials, Wi-Fi keys, developer secrets, and everyday logins.
            </p>
          </div>
          <Swiper
            modules={[Autoplay, FreeMode]}
            slidesPerView="auto"
            spaceBetween={18}
            loop
            speed={4200}
            allowTouchMove={false}
            freeMode={{ enabled: true, momentum: false }}
            autoplay={{ delay: 0, disableOnInteraction: false }}
            className="password-feature-swiper !max-w-full !overflow-hidden"
          >
            {[...PASSWORD_FEATURES, ...PASSWORD_FEATURES].map(([title, copy, Icon], index) => (
              <SwiperSlide key={`${title}-${index}`} className="password-feature-slide">
                <div className="flex h-full min-h-36 flex-col justify-between rounded-2xl bg-[#f6f3ee] px-4 py-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="mt-4 text-base font-medium text-slate-950">{title}</h3>
                    <p className="mt-2 text-sm leading-5 text-slate-600">{copy}</p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>
</div>
 
    <section className=" bg-white px-4 py-16 md:px-6">
          <div className="mx-auto max-w-7xl">
        <ToolSeoContent {...TOOL_SEO["password-generator"]} />
      </div>
      </section>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-emerald-200 animate-slide-up max-w-sm z-7 ">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
            <Check className="w-7 h-7" />
          </div>
          <div>
            <p className="font-bold text-lg">Success!</p>
            <p className="text-sm text-white/90">Password copied to clipboard</p>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
      <style jsx global>{`
        .password-feature-swiper .swiper-wrapper {
          align-items: stretch;
          display: flex;
          transition-timing-function: linear !important;
        }

        .password-feature-swiper .swiper-slide {
          flex-shrink: 0;
          height: auto;
        }

        .password-feature-swiper .password-feature-slide {
          width: calc((100% - 18px) / 2) !important;
        }

        @media (min-width: 640px) {
          .password-feature-swiper .password-feature-slide {
            width: calc((100% - 36px) / 3) !important;
          }
        }

        @media (min-width: 1024px) {
          .password-feature-swiper .password-feature-slide {
            width: calc((100% - 54px) / 4) !important;
          }
        }
      `}</style>
    </div>
  );
}


