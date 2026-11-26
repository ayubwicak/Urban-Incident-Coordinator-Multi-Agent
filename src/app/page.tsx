"use client";

import React, { useState, useCallback, useRef } from "react";
import Navbar, { ActiveTab } from "@/components/Navbar";
import CitizenPortal from "@/components/CitizenPortal";
import AgentConsole from "@/components/AgentConsole";
import ExecutiveDashboard from "@/components/ExecutiveDashboard";
import LiveDemoSplitView from "@/components/LiveDemoSplitView";
import BackendConfigModal from "@/components/BackendConfigModal";
import { AgentLog, AgentState, IncidentReport, MultiAgentDecision } from "@/types";
import { MOCK_CITY_INCIDENTS, MOCK_DECISION_FOR_JALAN_AMBLAS } from "@/lib/mockData";
import { INITIAL_AGENT_STATES, runAgentSimulation } from "@/lib/agentSimulation";
import { ShieldCheck } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("demo");
  const [currentIncident, setCurrentIncident] = useState<IncidentReport>(MOCK_CITY_INCIDENTS[0]);
  const [agentStates, setAgentStates] = useState<AgentState[]>(INITIAL_AGENT_STATES);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [decision, setDecision] = useState<MultiAgentDecision | null>(MOCK_DECISION_FOR_JALAN_AMBLAS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  // Backend connection states
  const [backendUrl, setBackendUrl] = useState("http://localhost:8000");
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [useLiveBackend, setUseLiveBackend] = useState(false);
  const [isBackendModalOpen, setIsBackendModalOpen] = useState(false);

  const cancelSimulationRef = useRef<(() => void) | null>(null);

  // Start Simulation or Live Backend Stream
  const handleStartSimulation = useCallback(() => {
    if (isSimulating) return;

    setIsSimulating(true);
    setLogs([]);
    setDecision(null);

    // If configured to use live backend and backend is reachable
    if (useLiveBackend) {
      const eventSource = new EventSource(`${backendUrl}/api/stream?incident_id=${currentIncident.id}`);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "log") {
            setLogs((prev) => [...prev, data.log]);
          } else if (data.type === "state_update") {
            setAgentStates(data.states);
          } else if (data.type === "decision_ready") {
            setDecision(data.decision);
            setIsSimulating(false);
            eventSource.close();
          }
        } catch (e) {
          console.error("Error parsing SSE event:", e);
        }
      };

      eventSource.onerror = () => {
        console.warn("SSE connection error. Falling back to internal simulation engine...");
        eventSource.close();
        // Fallback to internal simulation
        runLocalSimulation();
      };
      return;
    }

    // Default: Run robust built-in simulation engine
    runLocalSimulation();
  }, [currentIncident, isSimulating, speedMultiplier, useLiveBackend, backendUrl]);

  const runLocalSimulation = () => {
    const cancel = runAgentSimulation(
      currentIncident,
      {
        onLog: (newLog) => setLogs((prev) => [...prev, newLog]),
        onStateUpdate: (updatedStates) => setAgentStates(updatedStates),
        onDecisionReady: (finalDecision) => {
          setDecision(finalDecision);
          setIsSimulating(false);
        },
      },
      speedMultiplier
    );
    cancelSimulationRef.current = cancel;
  };

  // When citizen submits a report
  const handleSubmitReport = (newReport: IncidentReport) => {
    setCurrentIncident(newReport);
    setLogs([]);
    setAgentStates(INITIAL_AGENT_STATES);
    setDecision(null);

    // If user is in citizen tab, automatically switch to agent console
    if (activeTab === "citizen") {
      setActiveTab("agent-console");
    }

    // Start multi-agent process automatically
    setTimeout(() => {
      handleStartSimulation();
    }, 400);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsBackendModalOpen(true)}
        isBackendConnected={isBackendConnected}
        isSimulating={isSimulating}
      />

      {/* Main Content Area */}
      <main className="mx-auto flex-1 w-full max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "demo" && (
          <LiveDemoSplitView
            currentIncident={currentIncident}
            onSubmitReport={handleSubmitReport}
            agentStates={agentStates}
            logs={logs}
            isSimulating={isSimulating}
            onStartSimulation={handleStartSimulation}
            decision={decision}
            speedMultiplier={speedMultiplier}
            setSpeedMultiplier={setSpeedMultiplier}
          />
        )}

        {activeTab === "citizen" && (
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                Panel 1: Portal Laporan Warga (LaporWarga AI)
              </h2>
              <p className="text-xs text-slate-400">
                Form input pelaporan insiden darurat dengan foto, bahasa santai, dan koordinat GPS.
              </p>
            </div>
            <CitizenPortal
              onSubmitReport={handleSubmitReport}
              isSubmitting={isSimulating}
            />
          </div>
        )}

        {activeTab === "agent-console" && (
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                Panel 2: Live Agent Orchestration Console
              </h2>
              <p className="text-xs text-slate-400">
                Visualisasi waktu-nyata penalaran 4 agen spesialis (Triage, Regulasi RAG, Optimasi Spasial, dan Verifikasi Mandiri).
              </p>
            </div>
            <AgentConsole
              currentIncident={currentIncident}
              agentStates={agentStates}
              logs={logs}
              isSimulating={isSimulating}
              onStartSimulation={handleStartSimulation}
              decision={decision}
              onGoToExecutive={() => setActiveTab("executive")}
              speedMultiplier={speedMultiplier}
              setSpeedMultiplier={setSpeedMultiplier}
            />
          </div>
        )}

        {activeTab === "executive" && (
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                Panel 3: Executive Decision & Heatmap Dashboard
              </h2>
              <p className="text-xs text-slate-400">
                Peta sebaran krisis perkotaan, Kartu Keputusan Cerdas, draf SPT otomatis, dan aksi persetujuan Human-in-the-Loop.
              </p>
            </div>
            <ExecutiveDashboard
              currentIncident={currentIncident}
              decision={decision}
              onSelectIncident={(inc) => {
                setCurrentIncident(inc);
              }}
            />
          </div>
        )}
      </main>

      {/* Backend Teammate Integration Modal */}
      <BackendConfigModal
        isOpen={isBackendModalOpen}
        onClose={() => setIsBackendModalOpen(false)}
        backendUrl={backendUrl}
        setBackendUrl={setBackendUrl}
        isBackendConnected={isBackendConnected}
        setIsBackendConnected={setIsBackendConnected}
        useLiveBackend={useLiveBackend}
        setUseLiveBackend={setUseLiveBackend}
      />

      {/* Modern Hackathon Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <h4 className="text-xs font-bold text-white tracking-wide uppercase">
                Arsitektur Multi-Agen
              </h4>
              <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  Agen 1: Intake & Multimodal Triage
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  Agen 2: Policy & Jurisdiction (RAG)
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Agen 3: Impact & Resource Optimizer
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
                  Agen 4: Action & Critic (Self-Correction)
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white tracking-wide uppercase">
                Frontend Tech Stack
              </h4>
              <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                <li>&bull; Next.js 14 App Router & TypeScript</li>
                <li>&bull; Tailwind CSS + Glassmorphism UI</li>
                <li>&bull; Leaflet.js Interactive Incident Map</li>
                <li>&bull; Real-time SSE Stream Consumer</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white tracking-wide uppercase">
                Rekomendasi Backend Teman
              </h4>
              <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                <li>&bull; FastAPI (Python) + LangGraph / CrewAI</li>
                <li>&bull; Gemini 2.5 Flash / Pro (Multimodal)</li>
                <li>&bull; ChromaDB / FAISS (RAG Perda & SOP)</li>
                <li>&bull; Open-Meteo / BMKG Weather API</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white tracking-wide uppercase">
                Hackathon Readiness
              </h4>
              <p className="mt-2 text-[11px] text-slate-400 leading-relaxed">
                Frontend siap mendemokan skenario krisis end-to-end secara mandiri (offline mode) maupun tersambung ke backend API teman secara real-time.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="h-3 w-3" />
                  Production-Ready MVP
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-900 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <span>
              &copy; 2026 Multi-Agent Public Policy & Urban Incident Coordinator &middot; Tim Frontend
            </span>
            <span>Dibuat khusus untuk Kompetisi Hackathon Smart City & AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
