"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Download, History, Lock, Plus, RotateCcw, Shuffle, Trash2, Unlock } from "lucide-react";
import { COLOR_LENS_STORAGE_KEYS, cleanHex, getColourResult, hexToRgb, makeColourSlug, rgbToCmyk, rgbToHex, rgbToHsl } from "@/lib/colorLens";

const MAX_COLORS = 10;
const HISTORY_KEY = "pixholm_color_mixer_history_v1";
const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const STARTERS = [
  { id: "blue", hex: "#0247fe", ratio: 40, locked: false },
  { id: "yellow", hex: "#ffef33", ratio: 35, locked: false },
  { id: "red", hex: "#ef3340", ratio: 25, locked: false },
];
const MODELS = [
  ["ryb", "RYB · paint", "Approximate traditional pigment mixing"],
  ["rgb", "RGB · screen", "Weighted digital channel mixing"],
  ["hsl", "HSL · hue", "Circular hue, saturation and lightness interpolation"],
  ["oklab", "OKLab · perceptual", "Smoother blends based on visual perception"],
];
const PRESETS = [
  ["Ocean moss", ["#0247fe", "#ffef33", "#ffffff"], [45, 35, 20]],
  ["Warm clay", ["#ef3340", "#f6c453", "#7d4e3a"], [35, 40, 25]],
  ["Muted violet", ["#5b4bdb", "#ef7da0", "#8fa1b3"], [45, 30, 25]],
  ["Forest mist", ["#174f37", "#8fbc8f", "#f5f5dc"], [45, 35, 20]],
];

const normalized = (colors) => {
  const sum = colors.reduce((total, color) => total + Math.max(0, Number(color.ratio) || 0), 0);
  if (!sum) return colors.map((color, index) => ({ ...color, ratio: index ? 0 : 100 }));
  let used = 0;
  return colors.map((color, index) => {
    const ratio = index === colors.length - 1 ? 100 - used : Math.round((Math.max(0, Number(color.ratio) || 0) / sum) * 1000) / 10;
    used += ratio;
    return { ...color, ratio };
  });
};
const equalized = (colors) => {
  let used = 0;
  return colors.map((color, index) => {
    const ratio = index === colors.length - 1 ? 100 - used : Math.floor((1000 / colors.length)) / 10;
    used += ratio;
    return { ...color, ratio, locked: false };
  });
};
const parseState = () => {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const hexes = (params.get("colors") || "").split(",").map(cleanHex).filter(Boolean).slice(0, MAX_COLORS);
  if (hexes.length < 2) return null;
  const weights = (params.get("ratios") || "").split(",").map(Number);
  return { colors: normalized(hexes.map((hex, i) => ({ id: uid(), hex, ratio: Number.isFinite(weights[i]) ? weights[i] : 1, locked: false }))), model: MODELS.some(([key]) => key === params.get("model")) ? params.get("model") : "ryb" };
};
const randomHex = () => `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0")}`;
const weighted = (items, getter) => items.reduce((sum, item) => sum + getter(item) * item.ratio / 100, 0);

const rgbToRyb = ({ r, g, b }) => {
  let red = r / 255, green = g / 255, blue = b / 255;
  const white = Math.min(red, green, blue); red -= white; green -= white; blue -= white;
  const maxGreen = Math.max(red, green, blue); let yellow = Math.min(red, green); red -= yellow; green -= yellow;
  if (blue > 0 && green > 0) { blue /= 2; green /= 2; }
  yellow += green; blue += green;
  const maxYellow = Math.max(red, yellow, blue); if (maxYellow > 0) { const n = maxGreen / maxYellow; red *= n; yellow *= n; blue *= n; }
  return { r: red + white, y: yellow + white, b: blue + white };
};
const rybToRgb = ({ r, y, b }) => {
  const white = Math.min(r, y, b); r -= white; y -= white; b -= white;
  const maxYellow = Math.max(r, y, b); let green = Math.min(y, b); y -= green; b -= green;
  if (b > 0 && green > 0) { b *= 2; green *= 2; }
  r += y; green += y;
  const maxGreen = Math.max(r, green, b); if (maxGreen > 0) { const n = maxYellow / maxGreen; r *= n; green *= n; b *= n; }
  return { r: (r + white) * 255, g: (green + white) * 255, b: (b + white) * 255 };
};
const srgbToLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const linearToSrgb = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const rgbToOklab = ({ r, g, b }) => {
  r = srgbToLinear(r / 255); g = srgbToLinear(g / 255); b = srgbToLinear(b / 255);
  const l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b);
  const m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b);
  const s = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
  return { L: 0.2104542553*l + 0.793617785*m - 0.0040720468*s, a: 1.9779984951*l - 2.428592205*m + 0.4505937099*s, b: 0.0259040371*l + 0.7827717662*m - 0.808675766*s };
};
const oklabToRgb = ({ L, a, b }) => {
  const l = (L + 0.3963377774*a + 0.2158037573*b) ** 3;
  const m = (L - 0.1055613458*a - 0.0638541728*b) ** 3;
  const s = (L - 0.0894841775*a - 1.291485548*b) ** 3;
  return { r: linearToSrgb(4.0767416621*l - 3.3077115913*m + 0.2309699292*s), g: linearToSrgb(-1.2684380046*l + 2.6097574011*m - 0.3413193965*s), b: linearToSrgb(-0.0041960863*l - 0.7034186147*m + 1.707614701*s) };
};
const hslToRgb = ({ h, s, l }) => {
  s /= 100; l /= 100; const c = (1 - Math.abs(2*l - 1))*s, x = c*(1-Math.abs((h/60)%2-1)), m = l-c/2;
  const [r,g,b] = h < 60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return { r:(r+m)*255,g:(g+m)*255,b:(b+m)*255 };
};
const mix = (colors, model) => {
  const items = colors.map((color) => ({ ...color, rgb: hexToRgb(color.hex) }));
  if (model === "ryb") { const values = items.map((item) => ({ ...item, value: rgbToRyb(item.rgb) })); return rgbToHex(rybToRgb({ r: weighted(values,x=>x.value.r), y: weighted(values,x=>x.value.y), b: weighted(values,x=>x.value.b) })); }
  if (model === "oklab") { const values = items.map((item) => ({ ...item, value: rgbToOklab(item.rgb) })); return rgbToHex(oklabToRgb({ L: weighted(values,x=>x.value.L), a: weighted(values,x=>x.value.a), b: weighted(values,x=>x.value.b) })); }
  if (model === "hsl") { const values = items.map((item) => ({ ...item, value: rgbToHsl(item.rgb) })); const x=weighted(values,i=>Math.cos(i.value.h*Math.PI/180)), y=weighted(values,i=>Math.sin(i.value.h*Math.PI/180)); return rgbToHex(hslToRgb({ h:(Math.atan2(y,x)*180/Math.PI+360)%360, s:weighted(values,i=>i.value.s), l:weighted(values,i=>i.value.l) })); }
  return rgbToHex({ r: weighted(items,x=>x.rgb.r), g: weighted(items,x=>x.rgb.g), b: weighted(items,x=>x.rgb.b) });
};

export default function ColorMixer() {
  const [colors, setColors] = useState(STARTERS);
  const [model, setModel] = useState("ryb");
  const [ratioMode, setRatioMode] = useState("percentage");
  const [copied, setCopied] = useState("");
  const [history, setHistory] = useState([]);
  const results = useMemo(() => Object.fromEntries(MODELS.map(([key]) => [key, mix(colors, key)])), [colors]);
  const result = results[model];
  const details = getColourResult(result);
  const rgb = hexToRgb(result), hsl = rgbToHsl(rgb), cmyk = rgbToCmyk(rgb);

  useEffect(() => { const shared = parseState(); if (shared) { setColors(shared.colors); setModel(shared.model); } try { setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]")); } catch {} }, []);
  useEffect(() => { const timer = setTimeout(() => { setHistory((previous) => { const entry={ hex:result, model, colors:colors.map(({hex,ratio})=>({hex,ratio})), at:Date.now() }; const next=[entry,...previous.filter(x=>x.hex!==result)].slice(0,12); localStorage.setItem(HISTORY_KEY,JSON.stringify(next)); return next; }); }, 700); return () => clearTimeout(timer); }, [colors, model, result]);

  const setRatio = (id, requested) => setColors((current) => {
    const target = current.find((c) => c.id === id); if (!target || target.locked) return current;
    const lockedTotal = current.filter(c=>c.locked).reduce((s,c)=>s+c.ratio,0);
    const value = Math.max(0, Math.min(100 - lockedTotal, Number(requested) || 0));
    const remaining = Math.max(0, 100 - lockedTotal - value);
    const adjustable = current.filter(c=>c.id!==id&&!c.locked); const oldTotal=adjustable.reduce((s,c)=>s+c.ratio,0);
    let used=lockedTotal+value;
    return current.map((c) => {
      if (c.id===id) return {...c,ratio:value}; if(c.locked) return c;
      const index=adjustable.findIndex(x=>x.id===c.id); const ratio=index===adjustable.length-1?Math.max(0,100-used):(oldTotal?Math.round(remaining*c.ratio/oldTotal*10)/10:Math.round(remaining/adjustable.length*10)/10); used+=ratio; return {...c,ratio};
    });
  });
  const updateHex = (id, value) => setColors((current) => current.map((c)=>c.id===id?{...c,hex:cleanHex(value)||c.hex}:c));
  const add = (source) => setColors((current) => current.length>=MAX_COLORS?current:equalized([...current,{id:uid(),hex:source?.hex||randomHex(),ratio:0,locked:false}]));
  const remove = (id) => setColors((current) => current.length<=2?current:normalized(current.filter(c=>c.id!==id)));
  const move = (index, delta) => setColors((current) => { const next=[...current], to=index+delta; if(to<0||to>=next.length)return current; [next[index],next[to]]=[next[to],next[index]]; return next; });
  const copy = async (value, key) => { await navigator.clipboard.writeText(value); setCopied(key); setTimeout(()=>setCopied(""),1200); };
  const share = async () => { const params=new URLSearchParams({colors:colors.map(c=>c.hex.slice(1)).join(","),ratios:colors.map(c=>c.ratio).join(","),model}); const url=`${location.origin}/color/color-mixer?${params}`; window.history.replaceState(null,"",url); await copy(url,"share"); };
  const save = () => { try { const palettes=JSON.parse(localStorage.getItem(COLOR_LENS_STORAGE_KEYS.palettes)||"[]"); palettes.unshift({id:uid(),name:`${details.best.name} mix`,colours:[...colors.map(c=>c.hex),result],createdAt:new Date().toISOString()}); localStorage.setItem(COLOR_LENS_STORAGE_KEYS.palettes,JSON.stringify(palettes.slice(0,40))); setCopied("save"); setTimeout(()=>setCopied(""),1200); } catch {} };
  const exportFile = (type) => { const content=type==="json"?JSON.stringify({model,colors:colors.map(({hex,ratio})=>({hex,ratio})),result:{hex:result,rgb,hsl,cmyk,name:details.best.name}},null,2):`:root {\n${colors.map((c,i)=>`  --mix-color-${i+1}: ${c.hex};`).join("\n")}\n  --mixed-color: ${result};\n}`; const blob=new Blob([content],{type:type==="json"?"application/json":"text/css"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`pixholm-color-mix.${type}`; a.click(); URL.revokeObjectURL(a.href); };
  const load = (hexes, ratios, nextModel=model) => { setColors(normalized(hexes.map((hex,i)=>({id:uid(),hex,ratio:ratios?.[i]||1,locked:false})))); setModel(nextModel); };

  return (
    <main className="bg-[#f6f3ee] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="font-highlight text-xs uppercase tracking-[0.22em] text-primary">PixHolm Color Studio</p>
        <h1 className="mt-3 max-w-4xl font-heading text-[clamp(2.5rem,5vw,5rem)] font-normal leading-[0.95] tracking-[-0.04em] text-slate-950">Multi-Color Mixer</h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">Mix up to ten colors by percentage, then compare paint-style RYB, digital RGB, HSL and perceptual OKLab results. RYB is an approximation—real pigments vary by brand, opacity and surface.</p>

        <section className="mt-9 grid gap-6 xl:grid-cols-[1.08fr_.92fr]">
          <div className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-heading text-2xl">Mix your colors</h2><p className="mt-1 text-sm text-slate-500">Ratios always normalize to 100%.</p></div><div className="flex rounded-full bg-slate-100 p-1"><button onClick={()=>setRatioMode("percentage")} className={`rounded-full px-4 py-2 text-xs font-semibold ${ratioMode==="percentage"?"bg-white shadow-sm":"text-slate-500"}`}>Percentage</button><button onClick={()=>{setRatioMode("equal");setColors(equalized)}} className={`rounded-full px-4 py-2 text-xs font-semibold ${ratioMode==="equal"?"bg-white shadow-sm":"text-slate-500"}`}>Equal mix</button></div></div>
            <div className="mt-6 grid gap-4">
              {colors.map((color,index)=><article key={color.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-center gap-3"><input type="color" value={color.hex} onChange={e=>updateHex(color.id,e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border-0 bg-transparent" aria-label={`Color ${index+1}`} /><div className="min-w-0 flex-1"><label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Color {index+1}</label><input value={color.hex.toUpperCase()} onChange={e=>{const safe=cleanHex(e.target.value);if(safe)updateHex(color.id,safe)}} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase" /></div><div className="flex items-center"><button onClick={()=>setColors(c=>c.map(x=>x.id===color.id?{...x,locked:!x.locked}:x))} className="p-2 text-slate-500" aria-label={color.locked?"Unlock ratio":"Lock ratio"}>{color.locked?<Lock className="h-4 w-4"/>:<Unlock className="h-4 w-4"/>}</button><button onClick={()=>move(index,-1)} disabled={!index} className="p-2 text-slate-500 disabled:opacity-20" aria-label="Move up"><ArrowUp className="h-4 w-4"/></button><button onClick={()=>move(index,1)} disabled={index===colors.length-1} className="p-2 text-slate-500 disabled:opacity-20" aria-label="Move down"><ArrowDown className="h-4 w-4"/></button><button onClick={()=>add(color)} disabled={colors.length>=MAX_COLORS} className="p-2 text-slate-500 disabled:opacity-20" aria-label="Duplicate color"><Copy className="h-4 w-4"/></button><button onClick={()=>remove(color.id)} disabled={colors.length<=2} className="p-2 text-red-500 disabled:opacity-20" aria-label="Remove color"><Trash2 className="h-4 w-4"/></button></div></div><div className="mt-4 flex items-center gap-3"><input type="range" min="0" max="100" step="1" value={color.ratio} disabled={color.locked||ratioMode==="equal"} onChange={e=>{setRatioMode("percentage");setRatio(color.id,e.target.value)}} className="w-full accent-primary"/><input type="number" min="0" max="100" value={color.ratio} disabled={color.locked||ratioMode==="equal"} onChange={e=>setRatio(color.id,e.target.value)} className="w-20 rounded-xl border border-slate-200 px-3 py-2 text-right text-sm font-semibold"/><span className="text-sm text-slate-500">%</span></div></article>)}
            </div>
            <div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>add()} disabled={colors.length>=MAX_COLORS} className="inline-flex h-11 items-center gap-2 rounded-full bg-slate-950 px-5 text-sm font-semibold text-white disabled:opacity-40"><Plus className="h-4 w-4"/>Add color ({colors.length}/{MAX_COLORS})</button><button onClick={()=>setColors(current=>current.map(c=>({...c,hex:randomHex()})))} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 px-5 text-sm font-semibold"><Shuffle className="h-4 w-4"/>Random</button><button onClick={()=>{setColors(STARTERS);setModel("ryb")}} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 px-5 text-sm font-semibold"><RotateCcw className="h-4 w-4"/>Reset</button></div>
          </div>

          <div className="space-y-6">
            <section className="rounded-[2rem] bg-slate-950 p-5 text-white shadow-xl sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Mixed result</p><h2 className="mt-2 font-heading text-3xl">{details.best.name}</h2></div><button onClick={()=>copy(result.toUpperCase(),"hex")} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950">{copied==="hex"?"Copied":"Copy HEX"}</button></div><div className="mt-5 h-64 rounded-2xl shadow-inner" style={{background:result}}/><div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"><Value label="HEX" value={result.toUpperCase()}/><Value label="RGB" value={`${rgb.r}, ${rgb.g}, ${rgb.b}`}/><Value label="HSL" value={`${hsl.h}°, ${hsl.s}%, ${hsl.l}%`}/><Value label="CMYK" value={`${cmyk.c}, ${cmyk.m}, ${cmyk.y}, ${cmyk.k}`}/></div><div className="mt-5 flex flex-wrap gap-2"><Link href={`/color/colors/${makeColourSlug(details.best.name)}`} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">Open color details</Link><Link href={`/color/color-palette-generator?base=${encodeURIComponent(result)}`} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">Open in Palette Studio</Link><Link href="/color/color-contrast-checker" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">Check contrast</Link></div></section>
            <section className="rounded-[2rem] bg-white p-5 ring-1 ring-slate-200 sm:p-7"><h2 className="font-heading text-2xl">Compare mixing models</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{MODELS.map(([key,label,help])=><button key={key} onClick={()=>setModel(key)} className={`rounded-2xl border p-3 text-left transition ${model===key?"border-primary bg-primary/10":"border-slate-200"}`}><span className="block h-16 rounded-xl" style={{background:results[key]}}/><span className="mt-3 block text-sm font-semibold">{label}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{help}</span><span className="mt-2 block font-mono text-xs">{results[key].toUpperCase()}</span></button>)}</div></section>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2"><div className="rounded-[2rem] bg-white p-6 ring-1 ring-slate-200"><h2 className="font-heading text-2xl">Save, share and export</h2><div className="mt-4 flex flex-wrap gap-2"><button onClick={share} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">{copied==="share"?"Link copied":"Share exact mix"}</button><button onClick={save} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold">{copied==="save"?"Saved":"Save palette"}</button><button onClick={()=>exportFile("css")} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold"><Download className="h-4 w-4"/>CSS</button><button onClick={()=>exportFile("json")} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold"><Download className="h-4 w-4"/>JSON</button></div><div className="mt-5 flex overflow-hidden rounded-2xl">{colors.map(c=><div key={c.id} className="h-20" style={{background:c.hex,width:`${c.ratio}%`}} title={`${c.hex} ${c.ratio}%`}/>)}</div></div><div className="rounded-[2rem] bg-white p-6 ring-1 ring-slate-200"><h2 className="font-heading text-2xl">Preset recipes</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{PRESETS.map(([name,hexes,ratios])=><button key={name} onClick={()=>load(hexes,ratios)} className="rounded-2xl border border-slate-200 p-3 text-left"><span className="flex overflow-hidden rounded-lg">{hexes.map(hex=><span key={hex} className="h-10 flex-1" style={{background:hex}}/>)}</span><span className="mt-2 block text-sm font-semibold">{name}</span></button>)}</div></div></section>
        {history.length?<section className="mt-6 rounded-[2rem] bg-white p-6 ring-1 ring-slate-200"><div className="flex items-center gap-2"><History className="h-5 w-5 text-primary"/><h2 className="font-heading text-2xl">Recent mixes</h2></div><div className="mt-4 flex gap-3 overflow-x-auto pb-2">{history.map((item,i)=><button key={`${item.at}-${i}`} onClick={()=>load(item.colors.map(c=>c.hex),item.colors.map(c=>c.ratio),item.model)} className="min-w-32 rounded-2xl border border-slate-200 p-2 text-left"><span className="block h-16 rounded-xl" style={{background:item.hex}}/><span className="mt-2 block font-mono text-xs">{item.hex.toUpperCase()}</span></button>)}</div></section>:null}
      </div>
    </main>
  );
}

function Value({label,value}) { return <div className="rounded-xl bg-white/10 p-3"><span className="block text-[10px] uppercase tracking-[0.12em] text-white/45">{label}</span><span className="mt-1 block break-words font-mono text-xs text-white">{value}</span></div>; }
