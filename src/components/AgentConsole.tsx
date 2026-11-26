"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Cpu,
  BookOpen,
  CloudRain,
  ShieldAlert,
  CheckCircle,
  Play,
  RotateCcw,
  Sliders,
  Terminal,
  FileCode,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { AgentLog, AgentRole, AgentState, IncidentReport, MultiAgentDecision } from "@/types";

interface AgentConsoleProps {
  currentIncident: IncidentReport;
  agentStates: AgentState[];
  logs: AgentLog[];
  isSimulating: boolean;
  onStartSimulation: () => void;
  decision: MultiAgentDecision | null;
  onGoToExecutive: () => void;
  speedMultiplier: number;
  setSpeedMultiplier: (speed: number) => void;
}

const AGENT_ICONS: Record<AgentRole, React.ReactNode> = {
  triage: <Cpu className="h-5 w-5" />,
  policy: <BookOpen className="h-5 w-5" />,
  optimizer: <CloudRain className="h-5 w-5" />,
  critic: <ShieldAlert className="h-5 w-5" />,
};

const AGENT_THEMES: Record<AgentRole, { border: string; glow: string; text: string; bg: string }> = {
  triage: {
    border: "border-sky-500",
    glow: "shadow-sky-500/20",
    text: "text-sky-400",
    bg: "bg-sky-500/10",
  },
  policy: {
    border: "border-indigo-500",
    glow: "shadow-indigo-500/20",
    text: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  optimizer: {
    border: "border-amber-500",
    glow: "shadow-amber-500/20",
    text: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  critic: {
    border: "border-fuchsia-500",
    glow: "shadow-fuchsia-500/20",
    text: "text-fuchsia-400",
    bg: "bg-fuchsia-500/10",
  },
};

export default function AgentConsole({
  currentIncident,
  agentStates,
  logs,
  isSimulating,
  onStartSimulation,
  decision,
  onGoToExecutive,
  speedMultiplier,
  setSpeedMultiplier,
}: AgentConsoleProps) {
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<AgentRole | "all">("all");
  const [showJsonInspector, setShowJsonInspector] = useState(false);
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal on new log
  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const filteredLogs =
    selectedAgentFilter === "all"
      ? logs
      : logs.filter((l) => l.agentRole === selectedAgentFilter);

  const completedCount = agentStates.filter((a) => a.status === "completed").length;
  const isAllCompleted = completedCount === 4;

  return (
    <div className="space-y-6">
      {/* Top Incident Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
            <img
              src={currentIncident.photoUrl}
              alt="Bukti Laporan"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-sky-400">{currentIncident.id}</span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {currentIncident.category}
              </span>
            </div>
            <h3 className="line-clamp-1 text-sm font-semibold text-white">
              {currentIncident.title}
            </h3>
            <p className="line-clamp-1 text-xs text-slate-400">
              📍 {currentIncident.location.address} &middot; Oleh: {currentIncident.citizenName}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Speed Selector */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-slate-400">
            <Sliders className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
            <span className="mr-1 text-[11px]">Kecepatan:</span>
            {[0.5, 1, 2].map((s) => (
              <button
                key={s}
                onClick={() => setSpeedMultiplier(s)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                  speedMultiplier === s
                    ? "bg-sky-500/20 text-sky-300 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Trigger / Re-run Simulation */}
          <button
            onClick={onStartSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-sky-500/20 hover:opacity-90 disabled:opacity-50"
          >
            {isSimulating ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Agen Bekerja...</span>
              </>
            ) : (
              <>
                {logs.length > 0 ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span>{logs.length > 0 ? "Jalankan Ulang Simulasi" : "Mulai Alur 4 Agen"}</span>
              </>
            )}
          </button>

          {/* Jump to Executive Card Button */}
          {isAllCompleted && (
            <button
              onClick={onGoToExecutive}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 animate-pulse"
            >
              <span>Lihat Kartu Keputusan & Peta</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            onClick={() => setShowJsonInspector(!showJsonInspector)}
            className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white"
            title="Inspect Data JSON"
          >
            <FileCode className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 4 Agent Pipeline Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {agentStates.map((agent, index) => {
          const theme = AGENT_THEMES[agent.role];
          const isSelected = selectedAgentFilter === agent.role;

          return (
            <div
              key={agent.role}
              onClick={() =>
                setSelectedAgentFilter(isSelected ? "all" : agent.role)
              }
              className={`relative cursor-pointer overflow-hidden rounded-2xl border bg-slate-900/90 p-4 transition-all duration-300 hover:scale-[1.01] ${
                agent.status === "running"
                  ? `${theme.border} ring-2 ring-sky-500/40 shadow-xl ${theme.glow}`
                  : agent.status === "completed"
                  ? "border-emerald-500/40 bg-slate-900/90 shadow-md"
                  : "border-slate-800 bg-slate-950/60 opacity-80"
              } ${isSelected ? "ring-2 ring-white" : ""}`}
            >
              {/* Top Row: Icon, Number & Status Badge */}
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 ${theme.bg} ${theme.text}`}
                >
                  {AGENT_ICONS[agent.role]}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-500">
                    Step 0{index + 1}
                  </span>
                  {agent.status === "running" && (
                    <span className="flex items-center gap-1 rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                      <span className="h-1.5 w-1.5 animate-ping rounded-full bg-sky-400" />
                      Aktif
                    </span>
                  )}
                  {agent.status === "completed" && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      <CheckCircle className="h-3 w-3" />
                      Selesai
                    </span>
                  )}
                  {agent.status === "idle" && (
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                      Standby
                    </span>
                  )}
                </div>
              </div>

              {/* Agent Titles */}
              <div className="mt-3">
                <h4 className="text-xs font-bold text-white tracking-tight">
                  {agent.title}
                </h4>
                <p className="mt-0.5 text-[10px] text-slate-400 line-clamp-1">
                  {agent.name}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      agent.status === "completed"
                        ? "bg-emerald-400"
                        : "bg-gradient-to-r from-sky-400 to-indigo-500"
                    }`}
                    style={{ width: `${agent.progress}%` }}
                  />
                </div>
              </div>

              {/* Current Activity Message */}
              <div className="mt-3 min-h-[34px]">
                <p className="line-clamp-2 text-[11px] leading-snug text-slate-300">
                  {agent.currentActivity}
                </p>
              </div>

              {/* Key Metrics / Artifacts Preview */}
              {agent.metrics && (
                <div className="mt-3 border-t border-slate-800/80 pt-2 grid grid-cols-2 gap-2 text-[10px]">
                  {Object.entries(agent.metrics).map(([key, val]) => (
                    <div key={key} className="rounded bg-slate-950/60 p-1">
                      <span className="text-slate-500 block truncate">{key}</span>
                      <span className="text-slate-200 font-medium truncate block">
                        {String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Real-time Streaming Terminal Logs */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden">
        {/* Terminal Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
            </div>
            <div className="ml-2 flex items-center gap-1.5 text-xs font-mono font-medium text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-sky-400" />
              <span>Live Multi-Agent Orchestration Log Stream (SSE)</span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-500 mr-1 hidden sm:inline">Filter:</span>
            {(["all", "triage", "policy", "optimizer", "critic"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setSelectedAgentFilter(r)}
                className={`rounded px-2 py-0.5 text-[10px] font-mono uppercase transition-all ${
                  selectedAgentFilter === r
                    ? "bg-sky-500/20 text-sky-300 font-bold border border-sky-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Terminal Body */}
        <div className="max-h-[380px] min-h-[220px] overflow-y-auto p-4 font-mono text-xs space-y-2.5">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Sparkles className="h-8 w-8 text-slate-600 mb-2" />
              <p>Konsol siap. Klik &ldquo;Mulai Alur 4 Agen&rdquo; untuk menjalankan simulasi penalaran.</p>
              <span className="text-[11px] text-slate-600 mt-1">
                Visualisasi proses berpikir (Thought), eksekusi Tool, RAG Perda, hingga Self-Critic.
              </span>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const theme = AGENT_THEMES[log.agentRole];

              return (
                <div
                  key={log.id}
                  className="group flex items-start gap-3 rounded-lg p-1.5 transition-colors hover:bg-slate-900/60"
                >
                  <span className="shrink-0 text-[10px] text-slate-500 select-none">
                    [{log.timestamp}]
                  </span>

                  {/* Role Badge */}
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.2 text-[9px] font-bold uppercase border ${theme.border}/50 ${theme.bg} ${theme.text}`}
                  >
                    {log.agentRole}
                  </span>

                  {/* Type Badge */}
                  <span
                    className={`shrink-0 text-[10px] font-semibold ${
                      log.type === "tool_call"
                        ? "text-amber-400"
                        : log.type === "tool_result"
                        ? "text-emerald-400"
                        : log.type === "critic_audit"
                        ? "text-fuchsia-400"
                        : log.type === "final_decision"
                        ? "text-sky-300 font-bold"
                        : "text-slate-400"
                    }`}
                  >
                    {log.type === "tool_call" && "⚙ TOOL_CALL"}
                    {log.type === "tool_result" && "✔ TOOL_RESULT"}
                    {log.type === "critic_audit" && "🛡 CRITIC_AUDIT"}
                    {log.type === "final_decision" && "★ FINAL_DECISION"}
                    {log.type === "thought" && "💭 THOUGHT"}
                  </span>

                  {/* Content */}
                  <div className="flex-1 whitespace-pre-wrap leading-relaxed text-slate-200">
                    {log.content}
                  </div>
                </div>
              );
            })
          )}
          <div ref={terminalBottomRef} />
        </div>
      </div>

      {/* JSON Modal Inspector (For Technical Judges) */}
      {showJsonInspector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 p-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCode className="h-4 w-4 text-sky-400" />
                Inspect State & MultiAgentDecision Payload (JSON)
              </h3>
              <button
                onClick={() => setShowJsonInspector(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-slate-950 font-mono text-xs text-sky-300">
              <pre>
                {JSON.stringify(
                  {
                    incident: currentIncident,
                    agentStates: agentStates.map((a) => ({
                      role: a.role,
                      status: a.status,
                      progress: a.progress,
                      metrics: a.metrics,
                    })),
                    decision: decision || "Waiting for all 4 agents to finish...",
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
