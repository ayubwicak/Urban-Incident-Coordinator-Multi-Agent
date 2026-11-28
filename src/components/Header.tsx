"use client";

import React from "react";
import { PanelLeft, Play, Sun, Moon, ShieldCheck, User, LogOut } from "lucide-react";
import { ActiveTab } from "./Sidebar";
import { AuthSession, IncidentReport } from "@/types";

interface HeaderProps {
  session: AuthSession;
  onLogout: () => void;
  activeTab: ActiveTab;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
  currentIncident: IncidentReport;
  isSimulating: boolean;
  onStartSimulation: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

const TAB_TITLES: Record<ActiveTab, { title: string; subtitle: string }> = {
  demo: {
    title: "Live Demo Split View",
    subtitle: "Alur terintegrasi 4 agen dari aduan warga hingga disposisi tugas",
  },
  citizen: {
    title: "Portal Aduan Warga",
    subtitle: "Input laporan warga dengan bahasa bebas, foto kejadian, dan lokasi GPS",
  },
  "my-reports": {
    title: "Pantau Laporan",
    subtitle: "Riwayat laporan masuk, progres penanganan, dan notifikasi status resmi",
  },
  "agent-console": {
    title: "Konsol Orkestrasi Multi-Agen",
    subtitle: "Pemantauan proses berpikir agen, eksekusi tool, RAG, dan kritik mandiri",
  },
  executive: {
    title: "Executive Dashboard & Heatmap",
    subtitle: "Peta sebaran krisis kota, kartu keputusan, dan persetujuan Human-in-the-Loop",
  },
};

export default function Header({
  session,
  onLogout,
  activeTab,
  onToggleSidebar,
  onOpenMobileSidebar,
  currentIncident,
  isSimulating,
  onStartSimulation,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const currentMeta = TAB_TITLES[activeTab];
  const isPetugas = session.role === "petugas";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
          title="Buka Menu"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <button
          onClick={onToggleSidebar}
          className="hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 md:flex"
          title="Toggle Sidebar (Cmd+B)"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {currentMeta.title}
            </h1>
            {isPetugas && (
              <span className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:inline-block">
                {currentIncident.id}
              </span>
            )}
          </div>
          <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
            isPetugas
              ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
          }`}
        >
          {isPetugas ? <ShieldCheck className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
          <span>{isPetugas ? "Petugas" : "Warga"}</span>
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Ganti ke tema ${theme === "dark" ? "terang" : "gelap"}`}
          title={`Ganti ke tema ${theme === "dark" ? "terang" : "gelap"}`}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{theme === "dark" ? "Terang" : "Gelap"}</span>
        </button>

        {isPetugas && (
          <button
            onClick={onStartSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            {isSimulating ? (
              <>
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Jalankan 4 Agen</span>
                <span className="sm:hidden">Run</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          title="Keluar / Ganti Akun"
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 sm:hidden"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
