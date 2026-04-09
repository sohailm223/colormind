'use client'
import React, { useState, useEffect } from 'react';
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
import InternalToolsLinks from "@/app/components/InternalToolsLinks";

const PRESETS = {
  banking: { label: 'Banking', length: 20, symbols: true, numbers: true, uppercase: true, icon: Shield, color: 'from-blue-600 to-blue-500' },
  email: { label: 'Email', length: 16, symbols: true, numbers: true, uppercase: true, icon: Mail, color: 'from-blue-600 to-blue-500' },
  wifi: { label: 'Wi-Fi', length: 24, symbols: false, numbers: true, uppercase: false, icon: Wifi, color: 'from-green-500 to-emerald-500' },
  developer: { label: 'Developer', length: 32, symbols: true, numbers: true, uppercase: true, icon: Code, color: 'from-orange-500 to-red-500' },
  social: { label: 'Social', length: 14, symbols: false, numbers: true, uppercase: false, icon: Lock, color: 'from-blue-600 to-blue-500' },
};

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
    <div className="min-h-screen bg-[#0a0a0f] relative p-8 pt-24 overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Subtle Grid */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
        backgroundSize: '40px 40px'
      }} />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-7xl">
          
          {/* Header */}
          <div className="text-center mb-8">
           
            <h1 className="text-5xl md:text-6xl  mb-4 bg-gradient-to-r from-white via-blue-100 to-blue-100 bg-clip-text text-transparent font-heading">
              Password Generator
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Create ultra-secure passwords instantly with one click
            </p>
          </div>

          {/* Main Container */}
          <div className=" overflow-hidden">
            
            {/* Password Display Section */}
            <div className="p-6 md:p-8 bg-gradient-to-br from-white/[0.03] to-transparent border-b border-white/10">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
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
                <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/20 to-blue-400/20 rounded-2xl blur-xl transition-opacity ${password ? 'opacity-100' : 'opacity-0'}`} />
                <div className="relative bg-black/40 backdrop-blur-sm border-2 border-white/10 rounded-2xl overflow-hidden transition-all duration-300 group-hover:border-white/20">
                  <div className="p-6">
                    <div className={`font-mono text-2xl md:text-3xl text-white tracking-wider break-all leading-relaxed min-h-[80px] flex items-center ${isGenerating ? 'animate-pulse' : ''}`}>
                      {password ? (masked ? '•'.repeat(password.length) : password) : 'Click generate to create password...'}
                    </div>
                  </div>
                  
                  <div className="flex border-t border-white/10 bg-white/5">
                    <button
                      onClick={() => setMasked(!masked)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-4 text-gray-300 hover:text-white hover:bg-white/5 transition-all"
                    >
                      {masked ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                      <span className="text-sm font-medium hidden md:inline">{masked ? 'Show' : 'Hide'}</span>
                    </button>
                    <div className="w-px bg-white/10" />
                    <button
                      onClick={copy}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-4 text-gray-300 hover:text-white hover:bg-white/5 transition-all"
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
                    <span className="text-xs text-gray-400">Security Level</span>
                    <span className="text-xs text-gray-400">{entropy} bits · {crackTime(entropy)}</span>
                  </div>
                  <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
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
                <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" />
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
                            ? 'border-white/30 bg-white/10 scale-105'
                            : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10 hover:scale-105'
                        }`}
                      >
                        <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${preset.color} flex items-center justify-center shadow-lg transition-transform group-hover:rotate-12`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-sm font-semibold text-gray-300 group-hover:text-white transition-colors">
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
                  <label className="text-sm font-semibold text-gray-300">Password Length</label>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-white">{length}</span>
                    <span className="text-sm text-gray-500">characters</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="8"
                  max="40"
                  value={length}
                  onChange={(e) => setLength(+e.target.value)}
                  className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, rgb(59 130 246) 0%, rgb(147 51 234) ${((length - 8) / 32) * 100}%, rgba(255,255,255,0.1) ${((length - 8) / 32) * 100}%, rgba(255,255,255,0.1) 100%)`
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
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Include Characters</h3>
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
                          ? 'border-blue-500/50 bg-blue-500/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-white mb-1">{option.label}</p>
                        <p className="text-xs text-gray-500 font-mono">{option.example}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={option.checked}
                        onChange={() => option.setter(!option.checked)}
                        className="w-6 h-6 rounded-lg bg-white/10 border-2 border-white/20 text-blue-500 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={generate}
                disabled={isGenerating}
                className="w-full group relative px-8 py-5 bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500 hover:from-blue-600 hover:via-blue-500 hover:to-blue-400 text-white rounded-2xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-blue-500/50 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                <span className="relative flex items-center justify-center gap-3">
                  <RefreshCw className={`w-6 h-6 ${isGenerating ? 'animate-spin' : ''}`} />
                  {isGenerating ? 'Generating...' : 'Generate Password'}
                </span>
              </button>

              {/* Info Box */}
              <div className="mt-6 flex items-start gap-3 p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
                <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="text-blue-400 font-semibold mb-1">100% Private & Secure</p>
                  <p className="text-gray-400 leading-relaxed">
                    All passwords are generated locally in your browser. No data is ever stored or transmitted to any server.
                  </p>
                </div>
              </div>
            </div>
          </div>

         
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-4 max-w-7xl px-4 pb-8">
        <InternalToolsLinks currentToolSlug="password-generator" />
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/20 animate-slide-up max-w-sm z-7 ">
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
    </div>
  );
}


