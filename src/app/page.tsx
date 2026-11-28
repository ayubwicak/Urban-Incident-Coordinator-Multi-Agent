"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import Sidebar, { ActiveTab } from "@/components/Sidebar";
import Header from "@/components/Header";
import AuthScreen from "@/components/AuthScreen";
import CitizenPortal from "@/components/CitizenPortal";
import CitizenReportsView from "@/components/CitizenReportsView";
import AgentConsole from "@/components/AgentConsole";
import ExecutiveDashboard from "@/components/ExecutiveDashboard";
import LiveDemoSplitView from "@/components/LiveDemoSplitView";
import BackendConfigModal from "@/components/BackendConfigModal";
import {
  AgentLog,
  AgentState,
  AuthSession,
  IncidentReport,
  MultiAgentDecision,
} from "@/types";
import { MOCK_CITY_INCIDENTS, MOCK_DECISION_FOR_JALAN_AMBLAS } from "@/lib/mockData";
import { INITIAL_AGENT_STATES, runAgentSimulation } from "@/lib/agentSimulation";
import { clearSession, getCurrentSession } from "@/lib/auth";

const INCIDENTS_STORAGE_KEY = "urban-coordinator-incidents-v1";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [activeTab, setActiveTab] = useState<ActiveTab>("demo");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  const [incidentsList, setIncidentsList] = useState<IncidentReport[]>(MOCK_CITY_INCIDENTS);
  const [currentIncident, setCurrentIncident] = useState<IncidentReport>(MOCK_CITY_INCIDENTS[0]);
  const [agentStates, setAgentStates] = useState<AgentState[]>(INITIAL_AGENT_STATES);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [decision, setDecision] = useState<MultiAgentDecision | null>(
    MOCK_DECISION_FOR_JALAN_AMBLAS
  );
  const [isSimulating, setIsSimulating] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  // Backend connection states
  const [backendUrl, setBackendUrl] = useState("http://localhost:8000");
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [useLiveBackend, setUseLiveBackend] = useState(false);
  const [isBackendModalOpen, setIsBackendModalOpen] = useState(false);

  const cancelSimulationRef = useRef<(() => void) | null>(null);

  // Initialize theme, session, and stored incidents on mount
  useEffect(() => {
    const savedTheme = window.localStorage.getItem("urban-coordinator-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    const existingSession = getCurrentSession();
    if (existingSession) {
      setSession(existingSession);
      setActiveTab(existingSession.role === "warga" ? "citizen" : "demo");
    }

    try {
      const savedIncidents = window.localStorage.getItem(INCIDENTS_STORAGE_KEY);
      if (savedIncidents) {
        const parsed = JSON.parse(savedIncidents) as IncidentReport[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setIncidentsList(parsed);
          setCurrentIncident(parsed[0]);
        }
      }
    } catch {
      // ignore storage errors
    }

    setMounted(true);
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    window.localStorage.setItem("urban-coordinator-theme", theme);
  }, [theme, mounted]);

  // Persist incidents list when updated
  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(incidentsList));
    } catch {
      // ignore storage errors
    }
  }, [incidentsList, mounted]);

  // Enforce RBAC if role changes or unauthorized tab is active
  useEffect(() => {
    if (!session) return;
    if (
      session.role === "warga" &&
      activeTab !== "citizen" &&
      activeTab !== "my-reports"
    ) {
      setActiveTab("citizen");
    }
  }, [session, activeTab]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleAuthenticated = (newSession: AuthSession) => {
    setSession(newSession);
    setActiveTab(newSession.role === "warga" ? "citizen" : "demo");
  };

  const handleLogout = () => {
    if (cancelSimulationRef.current) {
      cancelSimulationRef.current();
    }
    clearSession();
    setSession(null);
    setIsSimulating(false);
    setIsBackendModalOpen(false);
  };

  const runLocalSimulation = useCallback(
    (targetIncident?: IncidentReport) => {
      const inc = targetIncident || currentIncident;
      const cancel = runAgentSimulation(
        inc,
        {
          onLog: (newLog) => setLogs((prev) => [...prev, newLog]),
          onStateUpdate: (updatedStates) => setAgentStates(updatedStates),
          onDecisionReady: (finalDecision) => {
            setDecision(finalDecision);
            setIsSimulating(false);
            setIncidentsList((prev) =>
              prev.map((item) =>
                item.id === inc.id && item.status === "DIPROSES_AGEN"
                  ? {
                      ...item,
                      status: "MENUNGGU_VERIFIKASI",
                      assignedAgencySummary: finalDecision.primaryAgency.name,
                    }
                  : item
              )
            );
          },
        },
        speedMultiplier
      );
      cancelSimulationRef.current = cancel;
    },
    [currentIncident, speedMultiplier]
  );

  const handleStartSimulation = useCallback(
    (targetIncident?: IncidentReport) => {
      if (isSimulating) return;
      const inc = targetIncident || currentIncident;

      setIsSimulating(true);
      setLogs([]);
      setDecision(null);

      if (useLiveBackend) {
        const eventSource = new EventSource(
          `${backendUrl}/api/stream?incident_id=${inc.id}`
        );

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
          runLocalSimulation(inc);
        };
        return;
      }

      runLocalSimulation(inc);
    },
    [currentIncident, isSimulating, useLiveBackend, backendUrl, runLocalSimulation]
  );

  const handleSubmitReport = (newReport: IncidentReport) => {
    setIncidentsList((prev) => [newReport, ...prev]);
    setCurrentIncident(newReport);
    setLogs([]);
    setAgentStates(INITIAL_AGENT_STATES);
    setDecision(null);

    if (session?.role === "warga") {
      // Warga goes to "Laporan Saya" tracking view; background AI verification runs
      setActiveTab("my-reports");
      setTimeout(() => {
        setIncidentsList((prev) =>
          prev.map((item) =>
            item.id === newReport.id
              ? {
                  ...item,
                  status: "MENUNGGU_VERIFIKASI",
                  assignedAgencySummary: "Dinas Bina Marga & Sumber Daya Air (PUPR Kota)",
                  citizenFeedback:
                    "Laporan Anda telah terverifikasi sistem dan diteruskan ke operator petugas untuk penugasan tim lapangan.",
                }
              : item
          )
        );
      }, 1600);
      return;
    }

    if (activeTab === "citizen") {
      setActiveTab("agent-console");
    }

    setTimeout(() => {
      handleStartSimulation(newReport);
    }, 350);
  };

  const handleApproveDispatch = (incidentId: string) => {
    setIncidentsList((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: "DISPATCHED",
              assignedAgencySummary:
                inc.assignedAgencySummary ||
                "Dinas Bina Marga & Sumber Daya Air (PUPR Kota) + Dishub",
              citizenFeedback:
                "Tim Reaksi Cepat telah disetujui operator dan sedang meluncur ke lokasi Anda (ETA: 18 menit).",
            }
          : inc
      )
    );
    if (currentIncident.id === incidentId) {
      setCurrentIncident((prev) => ({ ...prev, status: "DISPATCHED" }));
    }
  };

  if (!mounted) {
    return <div className="min-h-screen bg-slate-50 dark:bg-slate-950" />;
  }

  if (!session) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const isPetugas = session.role === "petugas";
  const safeTab: ActiveTab =
    !isPetugas && activeTab !== "citizen" && activeTab !== "my-reports"
      ? "citizen"
      : activeTab;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        session={session}
        onLogout={handleLogout}
        activeTab={safeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={sidebarMobileOpen}
        setMobileOpen={setSidebarMobileOpen}
        onOpenSettings={() => isPetugas && setIsBackendModalOpen(true)}
        isBackendConnected={isBackendConnected}
        isSimulating={isSimulating}
        agentStates={agentStates}
      />

      <div
        className={`flex min-h-screen flex-col transition-[margin-left] duration-200 ease-in-out ${
          sidebarCollapsed ? "md:ml-16" : "md:ml-64"
        }`}
      >
        <Header
          session={session}
          onLogout={handleLogout}
          activeTab={safeTab}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onOpenMobileSidebar={() => setSidebarMobileOpen(true)}
          currentIncident={currentIncident}
          isSimulating={isSimulating}
          onStartSimulation={() => handleStartSimulation()}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {isPetugas && safeTab === "demo" && (
              <LiveDemoSplitView
                session={session}
                incidentsList={incidentsList}
                currentIncident={currentIncident}
                onSelectIncident={(inc) => setCurrentIncident(inc)}
                onSubmitReport={handleSubmitReport}
                onApproveDispatch={handleApproveDispatch}
                agentStates={agentStates}
                logs={logs}
                isSimulating={isSimulating}
                onStartSimulation={() => handleStartSimulation()}
                decision={decision}
                speedMultiplier={speedMultiplier}
                setSpeedMultiplier={setSpeedMultiplier}
              />
            )}

            {safeTab === "citizen" && (
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {isPetugas
                      ? "Panel 1: Portal Laporan Warga (LaporWarga AI)"
                      : "Buat Laporan Insiden Warga"}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Form pelaporan insiden dengan foto bukti, uraian bebas, dan titik lokasi GPS.
                  </p>
                </div>
                <CitizenPortal
                  session={session}
                  onSubmitReport={handleSubmitReport}
                  isSubmitting={isSimulating}
                />
              </div>
            )}

            {safeTab === "my-reports" && (
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {isPetugas ? "Daftar Aduan Warga Masuk" : "Pantau Laporan Saya"}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isPetugas
                      ? "Seluruh laporan warga beserta status penanganan terkini."
                      : "Lacak status verifikasi dan penanganan laporan Anda secara real-time."}
                  </p>
                </div>
                <CitizenReportsView
                  session={session}
                  incidents={incidentsList}
                  onCreateNewReport={() => setActiveTab("citizen")}
                />
              </div>
            )}

            {isPetugas && safeTab === "agent-console" && (
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Panel 2: Live Agent Orchestration Console
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Visualisasi waktu-nyata penalaran 4 agen spesialis (Triage, Regulasi RAG, Optimasi Spasial, dan Verifikasi Mandiri).
                  </p>
                </div>
                <AgentConsole
                  currentIncident={currentIncident}
                  agentStates={agentStates}
                  logs={logs}
                  isSimulating={isSimulating}
                  onStartSimulation={() => handleStartSimulation()}
                  decision={decision}
                  onGoToExecutive={() => setActiveTab("executive")}
                  speedMultiplier={speedMultiplier}
                  setSpeedMultiplier={setSpeedMultiplier}
                />
              </div>
            )}

            {isPetugas && safeTab === "executive" && (
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Panel 3: Executive Decision & Heatmap Dashboard
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Peta sebaran krisis perkotaan, Kartu Keputusan Cerdas, draf SPT otomatis, dan aksi persetujuan Human-in-the-Loop.
                  </p>
                </div>
                <ExecutiveDashboard
                  session={session}
                  incidentsList={incidentsList}
                  currentIncident={currentIncident}
                  decision={decision}
                  onSelectIncident={(inc) => setCurrentIncident(inc)}
                  onApproveDispatch={handleApproveDispatch}
                />
              </div>
            )}
          </div>
        </main>

        <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
            <span>
              Multi-Agent Public Policy & Urban Incident Coordinator &middot; Sesi:{" "}
              <strong>{session.name}</strong> ({isPetugas ? "Petugas" : "Warga"})
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Clean Minimalist Design &middot; Light & Dark Mode
            </span>
          </div>
        </footer>
      </div>

      {isPetugas && (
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
      )}
    </div>
  );
}
