import React, { useState } from "react";
import MovableBackground from "./components/MovableBackground";
import DashboardStats from "./components/DashboardStats";
import PanicPanel from "./components/PanicPanel";
import DeliveryPanel from "./components/DeliveryPanel";
import AgentPanel from "./components/AgentPanel";
import HomeworkPanel from "./components/HomeworkPanel";
import ImageGenPanel from "./components/ImageGenPanel";
import MediaFinder from "./components/MediaFinder";

import {
  AlertOctagon, LayoutDashboard, Truck, Cpu, BookOpen, Image, Music, Flame, Sparkles, Shield, Heart
} from "lucide-react";

type TabType = "dashboard" | "panic" | "delivery" | "agent" | "homework" | "image" | "vibe";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [activeDeliveryName, setActiveDeliveryName] = useState<string | null>(null);
  const [artisticHUD, setArtisticHUD] = useState(true);

  // Triggered when Panic Button auto-orders a kit
  const handleTriggerDelivery = (itemName: string) => {
    setActiveDeliveryName(itemName);
    // Switch to delivery tab automatically so they can see progress!
    setActiveTab("delivery");
  };

  const handleClearDelivery = () => {
    setActiveDeliveryName(null);
  };

  return (
    <div className="relative min-h-screen retro-grid text-slate-800 flex flex-col font-sans transition-all selection:bg-indigo-200">
      
      {/* Immersive Retrofuturistic Movable Background reacting to mouse */}
      {artisticHUD && <MovableBackground />}

      {/* Main Structural Layout Frame */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex-1 flex flex-col px-4 md:px-8 py-6">
        
        {/* Core Header Navigation panel with Neomorphism style */}
        <header className="mb-8 p-5 neo-flat flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="neo-flat w-12 h-12 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-cyan-400 blur-[1px] animate-pulse flex items-center justify-center text-white">
                <AlertOctagon className="w-4 h-4 text-slate-900" />
              </div>
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[9px] font-mono font-bold text-rose-500 tracking-wider">
                  SYSTEM ACTIVE
                </span>
                {activeDeliveryName && (
                  <span className="text-[9px] font-mono font-bold text-cyan-600 bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded uppercase tracking-wider animate-bounce">
                    📦 DISPATCH ACTIVE
                  </span>
                )}
              </div>
              <h1 className="text-xl font-black tracking-tighter text-slate-800">CLUTCH.AI</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">Last Minute Life Saver</p>
            </div>
          </div>

          {/* Quick global controls and HUD toggles */}
          <div className="flex items-center gap-3">
            <div className="neo-inset px-4 py-2 flex items-center gap-3">
              <div className="text-right">
                <p className="text-[9px] font-bold text-slate-400 font-mono leading-none">CPU LOAD</p>
                <p className="text-xs font-mono text-cyan-500 font-bold">12.4%</p>
              </div>
              <div className="w-16 h-2 bg-slate-300 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 w-1/3"></div>
              </div>
            </div>

            <button
              onClick={() => setArtisticHUD(!artisticHUD)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono tracking-wider flex items-center gap-1.5 transition-all ${
                artisticHUD
                  ? "neo-inset text-cyan-600 font-bold"
                  : "neo-flat text-slate-500 hover:text-cyan-600"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              HUD Ambient: <span className="font-bold">{artisticHUD ? "ON" : "OFF"}</span>
            </button>
          </div>
        </header>

        {/* Tab buttons switcher row */}
        <nav className="mb-8 p-3 neo-inset grid grid-cols-3 md:grid-cols-7 gap-2">
          
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 ${
              activeTab === "dashboard"
                ? "neo-flat text-cyan-600 font-extrabold"
                : "text-slate-600 hover:text-cyan-600 hover:neo-flat"
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("panic")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 relative ${
              activeTab === "panic"
                ? "neo-flat text-rose-600 font-extrabold"
                : "text-slate-600 hover:text-rose-500 hover:neo-flat"
            }`}
          >
            <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="hidden md:inline">Panic Button</span>
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
          </button>

          <button
            onClick={() => setActiveTab("delivery")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 relative ${
              activeTab === "delivery"
                ? "neo-flat text-cyan-600 font-extrabold"
                : "text-slate-600 hover:text-cyan-600 hover:neo-flat"
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">10-Min Delivery</span>
            {activeDeliveryName && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyan-500 rounded-full animate-bounce" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("agent")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 ${
              activeTab === "agent"
                ? "neo-flat text-cyan-600 font-extrabold"
                : "text-slate-600 hover:text-cyan-600 hover:neo-flat"
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">AI Agent Mode</span>
          </button>

          <button
            onClick={() => setActiveTab("homework")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 ${
              activeTab === "homework"
                ? "neo-flat text-cyan-600 font-extrabold"
                : "text-slate-600 hover:text-cyan-600 hover:neo-flat"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Homework Help</span>
          </button>

          <button
            onClick={() => setActiveTab("image")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 ${
              activeTab === "image"
                ? "neo-flat text-cyan-600 font-extrabold"
                : "text-slate-600 hover:text-cyan-600 hover:neo-flat"
            }`}
          >
            <Image className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Diagram Maker</span>
          </button>

          <button
            onClick={() => setActiveTab("vibe")}
            className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col md:flex-row items-center justify-center gap-2 ${
              activeTab === "vibe"
                ? "neo-flat text-cyan-600 font-extrabold"
                : "text-slate-600 hover:text-cyan-600 hover:neo-flat"
            }`}
          >
            <Music className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Media Finder</span>
          </button>
        </nav>

        {/* Dynamic Panel Content container styled with beautiful Neomorphic shadows */}
        <main className="flex-1 p-6 neo-flat min-h-[500px]">
          {activeTab === "dashboard" && <DashboardStats />}
          {activeTab === "panic" && (
            <PanicPanel onTriggerDelivery={handleTriggerDelivery} activeDelivery={activeDeliveryName} />
          )}
          {activeTab === "delivery" && (
            <DeliveryPanel
              onOrderCompleted={handleTriggerDelivery}
              activeDeliveryName={activeDeliveryName}
              onClearDelivery={handleClearDelivery}
            />
          )}
          {activeTab === "agent" && <AgentPanel />}
          {activeTab === "homework" && <HomeworkPanel />}
          {activeTab === "image" && <ImageGenPanel />}
          {activeTab === "vibe" && <MediaFinder />}
        </main>

        {/* Humble, clean page footer */}
        <footer className="mt-8 pt-4 border-t border-slate-300 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 font-mono tracking-wider gap-2">
          <div className="text-[10px] text-slate-400 font-medium">SYSTEM HASH: 0x82f..921 | NODES: 12 ACTIVE | LATENCY: 22ms</div>
          <div className="flex gap-4 items-center">
            <div className="flex gap-1">
              <div className="w-1 h-4 bg-cyan-500"></div>
              <div className="w-1 h-4 bg-cyan-500 opacity-80"></div>
              <div className="w-1 h-4 bg-cyan-500 opacity-60"></div>
              <div className="w-1 h-4 bg-cyan-500 opacity-40"></div>
              <div className="w-1 h-4 bg-cyan-500 opacity-20"></div>
            </div>
            <p className="text-[10px] font-bold text-slate-600 uppercase flex items-center gap-1">
              CLUTCH.AI COGNITIVE NETWORK STABLE <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
