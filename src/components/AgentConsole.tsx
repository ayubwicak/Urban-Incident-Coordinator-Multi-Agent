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
  triage: <Cpu className="h-4 w-4" />,
  policy: <BookOpen className="h-4 w-4" />,
  optimizer: <CloudRain className="h-4 w-4" />,
  critic: <ShieldAlert className="h-4 w-4" />,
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
            <img
              src={currentIncident.photoUrl}
              alt="Bukti Laporan"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                {currentIncident.id}
              </span>
              <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {currentIncident.category}
              </span>
            </div>
            <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">
              {currentIncident.title}
            </h3>
            <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              📍 {currentIncident.location.address} &middot; Oleh: {currentIncident.citizenName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            <Sliders className="mr-1.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span className="mr-1 text-[11px]">Kecepatan:</span>
            {[0.5, 1, 2].map((s) => (
              <button
                key={s}
                onClick={() => setSpeedMultiplier(s)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  speedMultiplier === s
                    ? "bg-blue-600 font-semibold text-white dark:bg-blue-600"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            onClick={onStartSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            {isSimulating ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Agen Berpikir...</span>
              </>
            ) : (
              <>
                {logs.length > 0 ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span>{logs.length > 0 ? "Ulangi Simulasi" : "Mulai Alur 4 Agen"}</span>
              </>
            )}
          </button>

          {isAllCompleted && (
            <button
              onClick={onGoToExecutive}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <span>Lihat Keputusan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            onClick={() => setShowJsonInspector(!showJsonInspector)}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            title="Inspect Data JSON"
          >
            <FileCode className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {agentStates.map((agent, index) => {
          const isSelected = selectedAgentFilter === agent.role;

          return (
            <div
              key={agent.role}
              onClick={() =>
                setSelectedAgentFilter(isSelected ? "all" : agent.role)
              }
              className={`relative cursor-pointer overflow-hidden rounded-xl border bg-white p-4 transition-all duration-200 hover:border-slate-300 dark:bg-slate-900 dark:hover:border-slate-600 ${
                agent.status === "running"
                  ? "border-blue-600 shadow-sm ring-1 ring-blue-600 dark:border-blue-500 dark:ring-blue-500"
                  : agent.status === "completed"
                  ? "border-emerald-300 shadow-sm dark:border-emerald-500/40"
                  : "border-slate-200 opacity-90 dark:border-slate-800"
              } ${isSelected ? "ring-2 ring-blue-600 dark:ring-blue-500" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {AGENT_ICONS[agent.role]}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-slate-400">
                    Step 0{index + 1}
                  </span>
                  {agent.status === "running" && (
                    <span className="flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                      <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-500" />
                      Aktif
                    </span>
                  )}
                  {agent.status === "completed" && (
                    <span className="flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <CheckCircle className="h-3 w-3" />
                      Selesai
                    </span>
                  )}
                  {agent.status === "idle" && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      Standby
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <h4 className="text-xs font-bold tracking-tight text-slate-900 dark:text-white">
                  {agent.title}
                </h4>
                <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500 dark:text-slate-400">
                  {agent.name}
                </p>
              </div>

              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      agent.status === "completed"
                        ? "bg-emerald-600 dark:bg-emerald-500"
                        : "bg-blue-600 dark:bg-blue-500"
                    }`}
                    style={{ width: `${agent.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 min-h-[34px]">
                <p className="line-clamp-2 text-[11px] leading-snug text-slate-700 dark:text-slate-300">
                  {agent.currentActivity}
                </p>
              </div>

              {agent.metrics && (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-2 text-[10px] dark:border-slate-800">
                  {Object.entries(agent.metrics).map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded border border-slate-100 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <span className="block truncate text-slate-400">{key}</span>
                      <span className="block truncate font-semibold text-slate-800 dark:text-slate-200">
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

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Live Agent Orchestration Stream
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span className="mr-1 hidden text-[11px] text-slate-500 dark:text-slate-400 sm:inline">
              Filter:
            </span>
            {(["all", "triage", "policy", "optimizer", "critic"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setSelectedAgentFilter(r)}
                className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                  selectedAgentFilter === r
                    ? "bg-blue-600 font-semibold text-white dark:bg-blue-600"
                    : "text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[380px] min-h-[220px] space-y-2 overflow-y-auto bg-white p-4 font-mono text-xs dark:bg-slate-900">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Sparkles className="mb-2 h-7 w-7 text-slate-300 dark:text-slate-600" />
              <p className="font-medium text-slate-600 dark:text-slate-300">Konsol siap.</p>
              <span className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                Klik &ldquo;Mulai Alur 4 Agen&rdquo; untuk melihat proses penalaran otonom.
              </span>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-2.5 rounded p-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                <span className="shrink-0 select-none text-[10px] text-slate-400">
                  [{log.timestamp}]
                </span>

                <span className="shrink-0 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.2 text-[9px] font-bold uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {log.agentRole}
                </span>

                <span
                  className={`shrink-0 text-[10px] font-semibold ${
                    log.type === "tool_call"
                      ? "text-amber-700 dark:text-amber-400"
                      : log.type === "tool_result"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : log.type === "critic_audit"
                      ? "text-purple-700 dark:text-purple-400"
                      : log.type === "final_decision"
                      ? "font-bold text-slate-900 dark:text-blue-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {log.type === "tool_call" && "[TOOL]"}
                  {log.type === "tool_result" && "[RESULT]"}
                  {log.type === "critic_audit" && "[AUDIT]"}
                  {log.type === "final_decision" && "[DECISION]"}
                  {log.type === "thought" && "[THINK]"}
                </span>

                <div className="flex-1 whitespace-pre-wrap leading-relaxed text-slate-800 dark:text-slate-200">
                  {log.content}
                </div>
              </div>
            ))
          )}
          <div ref={terminalBottomRef} />
        </div>
      </div>

      {showJsonInspector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <FileCode className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                State & MultiAgentDecision Payload (JSON)
              </h3>
              <button
                onClick={() => setShowJsonInspector(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:bg-slate-950 dark:text-slate-200">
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
                    decision: decision || "Menunggu hasil eksekusi 4 agen...",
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
