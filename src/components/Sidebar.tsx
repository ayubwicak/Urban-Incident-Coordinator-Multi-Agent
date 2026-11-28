"use client";

import React, { useEffect } from "react";
import {
  FileText,
  Cpu,
  Layers,
  Settings2,
  PanelLeftClose,
  PanelLeft,
  X,
  Circle,
  Building2,
  Activity,
  ClipboardList,
  Sparkles,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { AgentRole, AgentState, AuthSession } from "@/types";

export type ActiveTab = "demo" | "citizen" | "my-reports" | "agent-console" | "executive";

interface SidebarProps {
  session: AuthSession;
  onLogout: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onOpenSettings: () => void;
  isBackendConnected: boolean;
  isSimulating: boolean;
  agentStates: AgentState[];
}

export default function Sidebar({
  session,
  onLogout,
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onOpenSettings,
  isBackendConnected,
  isSimulating,
  agentStates,
}: SidebarProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setCollapsed]);

  const isPetugas = session.role === "petugas";

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    live?: boolean;
  }> = isPetugas
    ? [
        {
          id: "demo",
          label: "Live Demo (Split)",
          icon: <Sparkles className="h-4 w-4 shrink-0" />,
          badge: "Utama",
        },
        {
          id: "citizen",
          label: "1. Portal Warga",
          icon: <FileText className="h-4 w-4 shrink-0" />,
        },
        {
          id: "my-reports",
          label: "2. Daftar Aduan",
          icon: <ClipboardList className="h-4 w-4 shrink-0" />,
        },
        {
          id: "agent-console",
          label: "3. Konsol Multi-Agen",
          icon: <Cpu className="h-4 w-4 shrink-0" />,
          live: isSimulating,
        },
        {
          id: "executive",
          label: "4. Executive & Map",
          icon: <Layers className="h-4 w-4 shrink-0" />,
        },
      ]
    : [
        {
          id: "citizen",
          label: "1. Buat Laporan",
          icon: <FileText className="h-4 w-4 shrink-0" />,
          badge: "Warga",
        },
        {
          id: "my-reports",
          label: "2. Laporan Saya",
          icon: <ClipboardList className="h-4 w-4 shrink-0" />,
        },
      ];

  const agentSummary: { role: AgentRole; title: string }[] = [
    { role: "triage", title: "1. Triage & CV" },
    { role: "policy", title: "2. Policy RAG" },
    { role: "optimizer", title: "3. Spasial & Cuaca" },
    { role: "critic", title: "4. Critic & SPT" },
  ];

  const initials = session.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-200">
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                    Urban Coordinator
                  </span>
                  <span className="rounded border border-slate-200 bg-slate-100 px-1 py-0.2 text-[9px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    v2.6
                  </span>
                </div>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {isPetugas ? "Panel Petugas & AI" : "Portal Pengaduan Warga"}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 py-4">
          {!collapsed && (
            <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {isPetugas ? "Navigasi Petugas (Akses Penuh)" : "Menu Warga"}
            </div>
          )}

          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm dark:bg-blue-600 dark:text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  } ${collapsed ? "justify-center px-0" : ""}`}
                >
                  <span
                    className={
                      isActive
                        ? "text-white"
                        : "text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white"
                    }
                  >
                    {item.icon}
                  </span>

                  {!collapsed && (
                    <div className="flex flex-1 items-center justify-between text-left">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`rounded px-1.5 py-0.2 text-[9px] font-medium ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "border border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {item.live && (
                        <span className="flex h-2 w-2">
                          <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {isPetugas && !collapsed && (
          <div className="border-t border-slate-200 px-3 py-3 dark:border-slate-800">
            <div className="mb-2 flex items-center justify-between px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span>Status 4 Agen</span>
              <Activity className="h-3 w-3 text-slate-400" />
            </div>

            <div className="space-y-1 text-[11px]">
              {agentSummary.map((item) => {
                const state = agentStates.find((a) => a.role === item.role);
                const isRunning = state?.status === "running";
                const isDone = state?.status === "completed";

                return (
                  <div
                    key={item.role}
                    className="flex items-center justify-between rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                  >
                    <span className="truncate text-slate-700 dark:text-slate-300">
                      {item.title}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Circle
                        className={`h-2 w-2 fill-current ${
                          isRunning
                            ? "animate-pulse text-amber-500"
                            : isDone
                            ? "text-emerald-500"
                            : "text-slate-300 dark:text-slate-600"
                        }`}
                      />
                      <span className="font-mono text-[10px] text-slate-400">
                        {isRunning ? "Run" : isDone ? "Done" : "Idle"}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        {isPetugas && !collapsed && (
          <div className="mb-2 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  isBackendConnected
                    ? "bg-emerald-500"
                    : isSimulating
                    ? "animate-pulse bg-amber-500"
                    : "bg-slate-400"
                }`}
              />
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {isBackendConnected ? "FastAPI Live" : "Simulasi SSE Demo"}
              </span>
            </div>
            <button
              onClick={onOpenSettings}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              title="Pengaturan Backend"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {isPetugas && collapsed && (
          <button
            onClick={onOpenSettings}
            title="Pengaturan Backend"
            className="mb-2 flex w-full items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        )}

        <div className="flex items-center justify-between pt-1">
          {!collapsed ? (
            <div className="flex w-full items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {initials || "US"}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {session.name}
                  </p>
                  <p className="flex items-center gap-1 truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {isPetugas ? (
                      <>
                        <ShieldCheck className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        <span>Petugas</span>
                      </>
                    ) : (
                      <>
                        <User className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Warga</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={onLogout}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                  title="Keluar / Ganti Akun"
                >
                  <LogOut className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCollapsed((prev) => !prev)}
                  className="hidden rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 md:block"
                  title="Tutup Sidebar (Cmd+B)"
                >
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex w-full flex-col items-center gap-1">
              <button
                onClick={onLogout}
                title="Keluar / Ganti Akun"
                className="flex w-full items-center justify-center rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCollapsed((prev) => !prev)}
                className="hidden w-full items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white md:flex"
                title="Buka Sidebar (Cmd+B)"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200 bg-white transition-[width] duration-200 ease-in-out dark:border-slate-800 dark:bg-slate-900 md:block ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-full border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
