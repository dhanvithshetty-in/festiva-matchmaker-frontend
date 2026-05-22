"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sparkles, MapPin, Wallet, SlidersHorizontal, CheckCircle2,
  Loader2, Star, Palette, Camera, TrendingDown, BadgeCheck, ChevronDown, Crown
} from "lucide-react";

const GOLD = "#C9A84C";
const GOLD_LIGHT = "#E8D5A3";
const GOLD_DARK = "#9A7B32";

const CITIES = ["Mumbai", "Bangalore", "Chennai", "Hyderabad"];

const LOADING_STEPS = [
  { id: "vector",  icon: Sparkles,      label: "Querying FAISS vector space",     sub: "Scanning 2,400+ vendor embeddings..." },
  { id: "budget",  icon: Wallet,         label: "Balancing budget constraints",    sub: "Running allocation optimisation..." },
  { id: "gemini",  icon: BadgeCheck,     label: "Drafting proposal via Gemini",    sub: "Generating personalised pitch..." },
];

function formatINR(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

function StarRating({ rating }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={13}
          fill={i < full ? GOLD : i === full && half ? "url(#half)" : "none"}
          stroke={i < full || (i === full && half) ? GOLD : "#D1C4A0"}
          strokeWidth={1.5}
        />
      ))}
      <span className="ml-1.5 text-sm font-semibold" style={{ color: GOLD }}>
        {rating.toFixed(1)}
      </span>
      <span className="text-xs text-stone-400 ml-0.5">/5.0</span>
    </span>
  );
}

function LoadingStepRow({ step, state }) {
  const Icon = step.icon;
  return (
    <div className={`flex items-start gap-4 py-3.5 px-5 rounded-xl transition-all duration-500 ${state === "active" ? "bg-amber-50/60 border border-amber-200/60" : ""} ${state === "pending" ? "opacity-35" : "opacity-100"}`}>
      <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${state === "done" ? "bg-emerald-50 border border-emerald-200" : state === "active" ? "border animate-pulse" : "bg-stone-100 border border-stone-200"}`} style={state === "active" ? { borderColor: GOLD, background: "#FFFBF0" } : {}}>
        {state === "done" ? <CheckCircle2 size={16} className="text-emerald-500" /> : state === "active" ? <Loader2 size={15} className="animate-spin" style={{ color: GOLD }} /> : <Icon size={14} className="text-stone-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium transition-colors duration-300 ${state === "done" ? "text-emerald-600" : state === "active" ? "text-stone-800" : "text-stone-400"}`}>{step.label}</p>
        {state === "active" && <p className="text-xs mt-0.5" style={{ color: GOLD_DARK }}>{step.sub}</p>}
        {state === "done" && <p className="text-xs text-emerald-500 mt-0.5">Complete</p>}
      </div>
    </div>
  );
}

function VendorCard({ type, vendor }) {
  const isDecor = type === "decor";
  const Icon = isDecor ? Palette : Camera;
  const tag = isDecor ? "Design & Decor" : "Photography";
  return (
    <div className="bg-stone-50 rounded-xl p-5 border border-stone-100 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 bg-white shadow-sm">
            <Icon size={12} style={{ color: GOLD }} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">{tag}</span>
        </div>
        <span className="text-sm font-bold text-stone-800">{formatINR(vendor.price)}</span>
      </div>
      <div>
        <h3 className="text-lg font-bold text-stone-900" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{vendor.name}</h3>
        <div className="mt-1"><StarRating rating={vendor.rating} /></div>
      </div>
      <p className="text-xs text-stone-500 leading-relaxed">{vendor.desc}</p>
    </div>
  );
}

export default function FestivaMatchmaker() {
  const [city, setCity] = useState("Mumbai");
  const [budget, setBudget] = useState(200000);
  const [decorRatio, setDecorRatio] = useState(60);
  const [phase, setPhase] = useState("idle"); 
  const [activeStep, setActiveStep] = useState(-1);
  const [doneSteps, setDoneSteps] = useState([]);
  const [results, setResults] = useState(null);
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef(null);

  useEffect(() => {
    function handler(e) { if (cityRef.current && !cityRef.current.contains(e.target)) setCityOpen(false); }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  async function handleCurate() {
    setPhase("loading");
    setDoneSteps([]);
    setActiveStep(0); 

    try {
      const response = await fetch("https://festiva-matchmaker-api.onrender.com/api/curate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, budget, decorRatio }),
      });

      if (!response.ok) throw new Error("FastAPI pipeline integration error");
      const data = await response.json();

      setDoneSteps([0]); setActiveStep(1); await delay(900);
      setDoneSteps([0, 1]); setActiveStep(2); await delay(900);
      setDoneSteps([0, 1, 2]); setActiveStep(-1); await delay(300);

      setResults(data);
      setPhase("results");

    } catch (error) {
      console.error("🚨 Full-stack API handshake failed:", error);
      setPhase("idle");
      alert("Handshake Failed: Ensure your Uvicorn script server is running locally on port 8000!");
    }
  }

  function handleReset() {
    setPhase("idle");
    setResults(null);
    setDoneSteps([]);
    setActiveStep(-1);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');
        * { box-sizing: border-box; }
        body { background-color: #FAFAF8; }
        .gold-input:focus { outline: none; border-color: ${GOLD}; box-shadow: 0 0 0 3px ${GOLD}22; }
        input[type=range] { -webkit-appearance: none; appearance: none; background: transparent; cursor: pointer; }
        input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: linear-gradient(to right, ${GOLD} var(--val, 50%), #E5DDD0 var(--val, 50%)); }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 18px; height: 18px; border-radius: 50%; background: white; border: 2px solid ${GOLD}; margin-top: -7px; box-shadow: 0 1px 6px rgba(0,0,0,0.15); transition: transform 0.15s; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .fade-up { animation: fadeUp 0.5s ease forwards; }
      `}</style>

      <div className="min-h-screen pb-24" style={{ background: "#FAFAF8", fontFamily: "'DM Sans', sans-serif" }}>
        
        {/* ── Hero ── */}
        <div className="text-center pt-16 pb-8 px-4">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="w-12 h-12 rounded-full border flex items-center justify-center" style={{ borderColor: GOLD_LIGHT, background: "#FFFDF7" }}>
              <Sparkles size={18} style={{ color: GOLD }} />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-stone-900 leading-none" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 700 }}>
            Festiva Moments
          </h1>
          <p className="mt-3 text-xs font-medium uppercase tracking-[4px] text-stone-400">Agentic AI Matchmaker</p>
          <div className="flex items-center justify-center gap-3 mt-5">
            <div className="w-10 h-px" style={{ background: GOLD_LIGHT }} />
            <div className="w-1 h-1 rotate-45" style={{ background: GOLD_LIGHT }} />
            <div className="w-10 h-px" style={{ background: GOLD_LIGHT }} />
          </div>
        </div>

        {/* ── Content ── */}
        <div className="max-w-2xl mx-auto px-4">
          
          {phase === "idle" && (
            <div className="bg-white rounded-3xl p-8 border border-stone-100 fade-up" style={{ boxShadow: "0 8px 48px rgba(0,0,0,0.06)" }}>
              {/* City */}
              <div className="mb-5">
                <label className="block text-xs font-semibold uppercase tracking-widest text-stone-400 mb-2"><MapPin size={11} className="inline mr-1.5 -mt-0.5" /> Destination city</label>
                <div ref={cityRef} className="relative">
                  <button onClick={() => setCityOpen(!cityOpen)} className="w-full flex items-center justify-between px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-800 hover:border-stone-300">
                    {city} <ChevronDown size={14} className="text-stone-400 transition-transform" style={{ transform: cityOpen ? "rotate(180deg)" : "none" }} />
                  </button>
                  {cityOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-stone-200 rounded-xl overflow-hidden z-10 shadow-xl">
                      {CITIES.map((c) => (
                        <button key={c} onClick={() => { setCity(c); setCityOpen(false); }} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-stone-50 ${c === city ? "font-semibold" : "text-stone-700"}`} style={{ color: c === city ? GOLD_DARK : undefined }}>{c}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Budget */}
              <div className="mb-5">
                <label className="block text-xs font-semibold uppercase tracking-widest text-stone-400 mb-2"><Wallet size={11} className="inline mr-1.5 -mt-0.5" /> Maximum budget (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-medium">₹</span>
                  <input type="number" className="gold-input w-full pl-8 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-800" min={100000} max={1000000} step={10000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
                </div>
              </div>

              {/* Slider */}
              <div className="mb-7">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-widest text-stone-400"><SlidersHorizontal size={11} className="inline mr-1.5 -mt-0.5" /> Decorator allocation</label>
                  <span className="text-sm font-bold" style={{ color: GOLD_DARK }}>{decorRatio}%</span>
                </div>
                <input type="range" min={40} max={80} step={1} value={decorRatio} style={{ "--val": `${((decorRatio - 40) / 40) * 100}%`, width: "100%" }} onChange={(e) => setDecorRatio(Number(e.target.value))} />
                <div className="flex justify-between text-xs text-stone-400 mt-1.5"><span>Decor {decorRatio}%</span><span>Photography {100 - decorRatio}%</span></div>
              </div>

              <button onClick={handleCurate} className="w-full py-4 rounded-xl font-semibold text-sm tracking-wide text-white transition-all hover:bg-stone-800 active:scale-[0.98]" style={{ background: "#1C1917" }}>Curate Top 3 Packages</button>
            </div>
          )}

          {phase === "loading" && (
            <div className="bg-white rounded-3xl p-8 border border-stone-100 fade-up" style={{ boxShadow: "0 8px 48px rgba(0,0,0,0.06)" }}>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3" style={{ background: "#FFFBF0", border: `1px solid ${GOLD_LIGHT}` }}>
                  <Loader2 size={20} className="animate-spin" style={{ color: GOLD }} />
                </div>
                <p className="font-semibold text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.2rem" }}>Analyzing 2,400+ Combinations…</p>
              </div>
              <div className="space-y-1">
                {LOADING_STEPS.map((step, i) => (
                  <LoadingStepRow key={step.id} step={step} state={doneSteps.includes(i) ? "done" : activeStep === i ? "active" : "pending"} />
                ))}
              </div>
            </div>
          )}

          {phase === "results" && results?.bundles && (
            <div className="space-y-8 fade-up">
              <div className="text-center mb-2">
                <p className="text-sm font-semibold tracking-widest uppercase text-stone-400 mb-2">Analysis Complete</p>
                <h2 className="text-3xl font-bold text-stone-900" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>Top 3 Recommended Tiers</h2>
              </div>

              {/* Loop through the Top 3 Bundles */}
              {results.bundles.map((bundle, index) => (
                <div key={bundle.id} className="bg-white rounded-3xl overflow-hidden border border-stone-200" style={{ boxShadow: "0 12px 48px rgba(0,0,0,0.04)" }}>
                  
                  {/* Tier Header */}
                  <div className="px-7 py-5 border-b border-stone-100 flex items-center justify-between" style={{ background: index === 0 ? "#FFFDF7" : "#FAFAF8" }}>
                    <div className="flex items-center gap-3">
                      {index === 0 ? <Crown size={18} style={{ color: GOLD }} /> : <BadgeCheck size={18} className="text-stone-400" />}
                      <h3 className="text-lg font-bold uppercase tracking-wider text-stone-800">{bundle.tier}</h3>
                    </div>
                    <div className="text-right">
                      <span className="block text-xl font-bold text-stone-900">{formatINR(bundle.total)}</span>
                      <span className="text-xs font-semibold text-emerald-500">{formatINR(bundle.savings)} retained</span>
                    </div>
                  </div>

                  {/* AI Pitch */}
                  <div className="px-7 py-5 bg-white">
                    <p className="text-stone-600 leading-relaxed italic" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "1.1rem" }}>
                      &ldquo;{bundle.pitch}&rdquo;
                    </p>
                  </div>

                  {/* Vendor Split */}
                  <div className="px-7 pb-7 pt-2 bg-white grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <VendorCard type="decor" vendor={bundle.dec} />
                    <VendorCard type="photo" vendor={bundle.pho} />
                  </div>
                </div>
              ))}

              <div className="text-center pt-4">
                <button onClick={handleReset} className="text-sm font-medium text-stone-500 hover:text-stone-800 underline underline-offset-4 transition-colors">Start new curation</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}