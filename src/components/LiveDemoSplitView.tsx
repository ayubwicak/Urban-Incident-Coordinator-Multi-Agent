"use client";

import React from "react";
import CitizenPortal from "./CitizenPortal";
import AgentConsole from "./AgentConsole";
import ExecutiveDashboard from "./ExecutiveDashboard";
import { AgentLog, AgentState, IncidentReport, MultiAgentDecision } from "@/types";
import { Sparkles, ArrowRight } from "lucide-react";

interface LiveDemoSplitViewProps {
  currentIncident: IncidentReport;
  onSubmitReport: (report: IncidentReport) => void;
  agentStates: AgentState[];
  logs: AgentLog[];
  isSimulating: boolean;
  onStartSimulation: () => void;
  decision: MultiAgentDecision | null;
  speedMultiplier: number;
  setSpeedMultiplier: (s: number) => void;
}

export default function LiveDemoSplitView({
  currentIncident,
  onSubmitReport,
  agentStates,
  logs,
  isSimulating,
  onStartSimulation,
  decision,
  speedMultiplier,
  setSpeedMultiplier,
}: LiveDemoSplitViewProps) {
  const completedCount = agentStates.filter((a) => a.status === "completed").length;

  return (
    <div className="space-y-8">
      {/* Presentation Stage Guide Header */}
      <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 p-4 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-xs font-bold text-sky-400 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              Skenario Live Demo Juri Hackathon
            </span>
            <span className="text-xs text-slate-400">
              Alur End-to-End: Warga Lapor $\rightarrow$ Penalaran 4 Agen $\rightarrow$ Eksekusi & Dispatch
            </span>
          </div>
          <h2 className="mt-1 text-base font-bold text-white">
            Simulasi Krisis Perkotaan: Jalan Amblas Depan Pasar Menjelang Hujan Badai
          </h2>
        </div>

        {/* Workflow steps indicator */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1 text-sky-400 font-semibold">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 border border-sky-500/40 text-[10px]">
              1
            </span>
            <span>Input Warga</span>
          </div>
          <ArrowRight className="h-3 w-3 text-slate-600" />
          <div
            className={`flex items-center gap-1 font-semibold ${
              isSimulating ? "text-amber-400 animate-pulse" : completedCount > 0 ? "text-emerald-400" : "text-slate-500"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-[10px]">
              2
            </span>
            <span>Penalaran 4 Agen ({completedCount}/4)</span>
          </div>
          <ArrowRight className="h-3 w-3 text-slate-600" />
          <div
            className={`flex items-center gap-1 font-semibold ${
              completedCount === 4 ? "text-emerald-400" : "text-slate-500"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-[10px]">
              3
            </span>
            <span>Human-in-the-Loop</span>
          </div>
        </div>
      </div>

      {/* Section 1: Citizen Report */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-slate-950">
            1
          </span>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Langkah 1: Laporan Masuk dari Warga (Input Tidak Terstruktur)
          </h3>
        </div>
        <CitizenPortal onSubmitReport={onSubmitReport} isSubmitting={isSimulating} />
      </div>

      {/* Section 2: Agent Orchestration Console */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white">
            2
          </span>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Langkah 2: Proses Berpikir Multi-Agen (Live Orchestration Console)
          </h3>
        </div>
        <AgentConsole
          currentIncident={currentIncident}
          agentStates={agentStates}
          logs={logs}
          isSimulating={isSimulating}
          onStartSimulation={onStartSimulation}
          decision={decision}
          onGoToExecutive={() => {
            const el = document.getElementById("executive-section");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
          speedMultiplier={speedMultiplier}
          setSpeedMultiplier={setSpeedMultiplier}
        />
      </div>

      {/* Section 3: Executive Decision & Heatmap */}
      <div id="executive-section" className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-slate-950">
            3
          </span>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Langkah 3: Kartu Keputusan Cerdas, Peta Insiden, & Human-in-the-Loop
          </h3>
        </div>
        <ExecutiveDashboard currentIncident={currentIncident} decision={decision} />
      </div>
    </div>
  );
}
