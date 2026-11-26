"use client";

import React from "react";
import { Cpu, MapPin, Layers, Radio, Settings2, Sparkles } from "lucide-react";

export type ActiveTab = "demo" | "citizen" | "agent-console" | "executive";

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenSettings: () => void;
  isBackendConnected: boolean;
  isSimulating: boolean;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenSettings,
  isBackendConnected,
  isSimulating,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-sky-500 to-emerald-400 p-0.5 shadow-lg shadow-sky-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
              <Cpu className="h-5 w-5 text-sky-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                Multi-Agent Public Policy & Urban Incident Coordinator
              </span>
              <span className="hidden rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-400 md:inline-flex">
                Pemkot AI v2.6
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Orkestrasi Multi-Agen Otonom &middot; RAG Regulasi &middot; Optimasi Spasial-Cuaca &middot; Human-in-the-Loop
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <nav className="hidden items-center rounded-lg border border-slate-800 bg-slate-900/60 p-1 lg:flex">
          <button
            onClick={() => setActiveTab("demo")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "demo"
                ? "bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Live Demo (Split)
          </button>

          <button
            onClick={() => setActiveTab("citizen")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "citizen"
                ? "bg-slate-800 text-sky-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            1. Portal Warga
          </button>

          <button
            onClick={() => setActiveTab("agent-console")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "agent-console"
                ? "bg-slate-800 text-sky-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            2. Konsol Multi-Agen
            {isSimulating && (
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("executive")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "executive"
                ? "bg-slate-800 text-sky-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            3. Executive & Heatmap
          </button>
        </nav>

        {/* Status & Backend Settings */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1 sm:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                isBackendConnected ? "bg-emerald-400" : "bg-sky-400 animate-pulse"
              }`}
            />
            <span className="text-[11px] font-medium text-slate-300">
              {isBackendConnected ? "FastAPI Live" : "Simulasi SSE Demo"}
            </span>
          </div>

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-xs text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            title="Pengaturan Koneksi Backend"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Nav Switcher */}
      <div className="flex border-t border-slate-800/80 bg-slate-950 px-2 py-1.5 lg:hidden">
        <button
          onClick={() => setActiveTab("demo")}
          className={`flex-1 py-1.5 text-center text-xs font-medium ${
            activeTab === "demo" ? "text-sky-400 font-bold" : "text-slate-400"
          }`}
        >
          Demo Split
        </button>
        <button
          onClick={() => setActiveTab("citizen")}
          className={`flex-1 py-1.5 text-center text-xs font-medium ${
            activeTab === "citizen" ? "text-sky-400 font-bold" : "text-slate-400"
          }`}
        >
          Portal Warga
        </button>
        <button
          onClick={() => setActiveTab("agent-console")}
          className={`flex-1 py-1.5 text-center text-xs font-medium ${
            activeTab === "agent-console" ? "text-sky-400 font-bold" : "text-slate-400"
          }`}
        >
          Konsol Agen
        </button>
        <button
          onClick={() => setActiveTab("executive")}
          className={`flex-1 py-1.5 text-center text-xs font-medium ${
            activeTab === "executive" ? "text-sky-400 font-bold" : "text-slate-400"
          }`}
        >
          Executive
        </button>
      </div>
    </header>
  );
}
