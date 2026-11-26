"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  Users,
  CloudRain,
  ChevronRight,
  Building2,
  AlertTriangle,
} from "lucide-react";
import { IncidentReport, MultiAgentDecision } from "@/types";
import { MOCK_CITY_INCIDENTS, MOCK_DECISION_FOR_JALAN_AMBLAS } from "@/lib/mockData";
import SPTModal from "./SPTModal";

const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });

interface ExecutiveDashboardProps {
  currentIncident: IncidentReport;
  decision: MultiAgentDecision | null;
  onSelectIncident?: (incident: IncidentReport) => void;
}

export default function ExecutiveDashboard({
  currentIncident,
  decision = MOCK_DECISION_FOR_JALAN_AMBLAS,
  onSelectIncident,
}: ExecutiveDashboardProps) {
  const [incidentsList, setIncidentsList] = useState<IncidentReport[]>(MOCK_CITY_INCIDENTS);
  const activeDecision = decision || MOCK_DECISION_FOR_JALAN_AMBLAS;
  const [isDispatched, setIsDispatched] = useState(
    currentIncident.status === "DISPATCHED"
  );
  const [isSPTModalOpen, setIsSPTModalOpen] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<"reasoning" | "spt" | "citizen-msg">("reasoning");

  // Handle Human-in-the-Loop Approval & Dispatch
  const handleApproveAndDispatch = () => {
    setIsDispatched(true);
    // Fire celebratory confetti for the hackathon presentation!
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.7 },
      colors: ["#38bdf8", "#818cf8", "#34d399", "#f59e0b"],
    });

    // Update incident list status
    setIncidentsList((prev) =>
      prev.map((inc) =>
        inc.id === currentIncident.id ? { ...inc, status: "DISPATCHED" } : inc
      )
    );
  };

  const priorityColor =
    activeDecision.priorityLevel === "P1"
      ? "text-rose-400 border-rose-500/40 bg-rose-500/10"
      : "text-amber-400 border-amber-500/40 bg-amber-500/10";

  return (
    <div className="space-y-6">
      {/* Top Metric KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Laporan Aktif Hari Ini</span>
            <Building2 className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">4</span>
            <span className="text-xs text-emerald-400">+1 baru</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Prioritas Kritis (P1)</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-400">2</span>
            <span className="text-xs text-rose-300">Butuh Aksi Cepat</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Unit Lapangan Ditugaskan</span>
            <Users className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-300">
              {isDispatched ? "2 Tim" : "1 Tim"}
            </span>
            <span className="text-xs text-slate-400">Bina Marga & Dishub</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Rata-Rata Waktu Tanggap</span>
            <Clock className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-400">18 Menit</span>
            <span className="text-xs text-slate-400">SLA &lt; 45 mnt</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Map & List (7 cols), Right Decision Card & HitL (5 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Interactive City Map & Incident Feed */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-sky-400" />
                  Peta Sebaran Insiden Kota & Zona Dampak
                </h3>
                <p className="text-[11px] text-slate-400">
                  Visualisasi klaster darurat berdasarkan skor urgensi AI & radar cuaca
                </p>
              </div>

              {/* Priority Legend */}
              <div className="flex items-center gap-2 text-[10px]">
                <span className="flex items-center gap-1 text-rose-400 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> P1 Kritis
                </span>
                <span className="flex items-center gap-1 text-amber-400 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> P2 Tinggi
                </span>
                <span className="flex items-center gap-1 text-sky-400 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-sky-500" /> P3 Sedang
                </span>
              </div>
            </div>

            {/* Leaflet Incident Map */}
            <LeafletMap
              mode="heatmap"
              center={[currentIncident.location.latitude, currentIncident.location.longitude]}
              zoom={13}
              incidents={incidentsList}
              selectedIncident={currentIncident}
              onSelectIncident={(inc) => {
                if (onSelectIncident) onSelectIncident(inc);
              }}
              height="340px"
            />
          </div>

          {/* Incident Feed List Below Map */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl">
            <h4 className="mb-3 text-xs font-semibold text-slate-300 uppercase">
              Daftar Insiden Terverifikasi di Sentra
            </h4>
            <div className="space-y-2">
              {incidentsList.map((inc) => {
                const isSelected = inc.id === currentIncident.id;
                return (
                  <div
                    key={inc.id}
                    onClick={() => onSelectIncident && onSelectIncident(inc)}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                      isSelected
                        ? "border-sky-500 bg-sky-500/10 shadow-md"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 overflow-hidden rounded-lg border border-slate-800 shrink-0">
                        <img
                          src={inc.photoUrl}
                          alt={inc.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-sky-400">{inc.id}</span>
                          <span className="text-[10px] font-semibold text-slate-300">
                            {inc.category}
                          </span>
                        </div>
                        <h5 className="text-xs font-bold text-white line-clamp-1">{inc.title}</h5>
                        <p className="text-[10px] text-slate-400">
                          {inc.location.address} &middot; {inc.timestamp}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          inc.status === "DISPATCHED" || (isSelected && isDispatched)
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-amber-500/20 text-amber-400 animate-pulse"
                        }`}
                      >
                        {inc.status === "DISPATCHED" || (isSelected && isDispatched)
                          ? "DISPATCHED"
                          : "MENUNGGU OPERATOR"}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-600" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Smart Decision Card & Human-in-the-Loop (5 cols) */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-sky-500/40 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-5 shadow-2xl">
            {/* Card Header & Urgency Gauge */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-400">
                    KARTU KEPUTUSAN CERDAS
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Rekomendasi Multi-Agen Otonom
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-white">
                  {currentIncident.title}
                </h3>
              </div>

              {/* Priority Score Circle Badge */}
              <div
                className={`flex flex-col items-center justify-center rounded-xl border px-3 py-1.5 ${priorityColor}`}
              >
                <span className="text-lg font-black leading-none">
                  {activeDecision.urgencyScore}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  {activeDecision.priorityLevel} {activeDecision.severity}
                </span>
              </div>
            </div>

            {/* Decision Highlights */}
            <div className="mt-4 space-y-3 text-xs">
              {/* Primary & Support Agency */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <span className="text-[10px] font-semibold text-slate-400 uppercase block mb-1">
                  Kewenangan Instansi Pelaksana (Hasil RAG)
                </span>
                <div className="text-xs font-bold text-sky-300">
                  {activeDecision.primaryAgency.name}
                </div>
                <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                  {activeDecision.primaryAgency.reason}
                </p>

                {/* Support Agency Badges */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeDecision.supportAgencies.map((sa) => (
                    <span
                      key={sa.code}
                      className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 border border-slate-700"
                    >
                      + {sa.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Spatial & Weather Context */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-400">
                    <CloudRain className="h-3 w-3" />
                    Konteks Cuaca (BMKG)
                  </div>
                  <p className="mt-1 text-[10px] text-slate-300 line-clamp-2">
                    {activeDecision.spatialAndWeatherContext.rainProbability}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-sky-400">
                    <Building2 className="h-3 w-3" />
                    Fasilitas Vital Sekitar
                  </div>
                  <p className="mt-1 text-[10px] text-slate-300 line-clamp-2">
                    {activeDecision.spatialAndWeatherContext.vitalFacilityNearby} (
                    {activeDecision.spatialAndWeatherContext.distanceToFacilityMeters}m)
                  </p>
                </div>
              </div>

              {/* Allocated Field Team */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    Tim Lapangan Dialokasikan
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">
                    Jarak: {activeDecision.allocatedTeam.distanceKm} km (ETA:{" "}
                    {activeDecision.allocatedTeam.etaMinutes} mnt)
                  </span>
                </div>
                <div className="mt-1 font-bold text-white">
                  {activeDecision.allocatedTeam.teamName}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {activeDecision.allocatedTeam.currentLocation} &middot;{" "}
                  {activeDecision.allocatedTeam.personnelCount} Personel Siaga
                </div>
              </div>
            </div>

            {/* Deep Detail Switcher Tabs */}
            <div className="mt-4 border-t border-slate-800 pt-3">
              <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("reasoning")}
                  className={`flex-1 rounded-md py-1 text-center font-medium transition-all ${
                    activeDetailTab === "reasoning"
                      ? "bg-slate-800 text-sky-400 font-bold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Rantai Penalaran
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("spt")}
                  className={`flex-1 rounded-md py-1 text-center font-medium transition-all ${
                    activeDetailTab === "spt"
                      ? "bg-slate-800 text-sky-400 font-bold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Draf Dokumen SPT
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab("citizen-msg")}
                  className={`flex-1 rounded-md py-1 text-center font-medium transition-all ${
                    activeDetailTab === "citizen-msg"
                      ? "bg-slate-800 text-sky-400 font-bold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Pesan Warga
                </button>
              </div>

              {/* Tab 1: Reasoning Trace & Legal Bases */}
              {activeDetailTab === "reasoning" && (
                <div className="mt-3 space-y-2.5 text-[11px]">
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-2.5">
                    <span className="font-semibold text-indigo-300 block mb-1">
                      ⚖ Dasar Hukum & Regulasi (RAG Verified):
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {activeDecision.legalBases.map((lb, i) => (
                        <li key={i}>
                          <strong>{lb.regulation} {lb.article}</strong>: {lb.summary}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-950/20 p-2.5">
                    <span className="font-semibold text-fuchsia-300 block mb-0.5">
                      🛡 Hasil Audit Mandiri (Critic Agent):
                    </span>
                    <p className="text-slate-300">{activeDecision.criticAudit.correctionNote}</p>
                    <span className="mt-1 block text-[10px] text-fuchsia-400 font-mono">
                      Skor Validitas: {activeDecision.criticAudit.confidenceScore}% (Tanpa Konflik Beban Kerja)
                    </span>
                  </div>
                </div>
              )}

              {/* Tab 2: Draft SPT Preview & Open Modal */}
              {activeDetailTab === "spt" && (
                <div className="mt-3 space-y-2 text-[11px]">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1 text-slate-300">
                    <div className="flex justify-between font-mono text-[10px] text-slate-400">
                      <span>No: {activeDecision.draftSPT.sptNumber}</span>
                      <span>SLA: {activeDecision.draftSPT.slaHours} Jam</span>
                    </div>
                    <p className="text-white font-medium line-clamp-2">
                      &ldquo;{activeDecision.draftSPT.mission}&rdquo;
                    </p>
                    <div className="text-[10px] text-slate-400 pt-1">
                      Pejabat: {activeDecision.draftSPT.signatory} ({activeDecision.draftSPT.signatoryPosition})
                    </div>
                  </div>
                  <button
                    onClick={() => setIsSPTModalOpen(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
                  >
                    <FileText className="h-3.5 w-3.5 text-sky-400" />
                    Buka Format Cetak Resmi SPT
                  </button>
                </div>
              )}

              {/* Tab 3: Citizen WhatsApp / SMS Notification Preview */}
              {activeDetailTab === "citizen-msg" && (
                <div className="mt-3 space-y-2">
                  <div className="rounded-2xl border border-emerald-500/30 bg-[#0b141a] p-3 text-xs text-slate-200 shadow-inner">
                    <div className="flex items-center justify-between pb-1 text-[10px] text-emerald-400 font-mono">
                      <span>📱 WhatsApp Notifikasi Otomatis</span>
                      <span>{activeDecision.citizenResponseDraft.recipient}</span>
                    </div>
                    <div className="rounded-xl bg-[#202c33] p-2.5 text-[11px] leading-relaxed text-slate-100 shadow">
                      {activeDecision.citizenResponseDraft.message}
                      <span className="block text-right text-[9px] text-slate-400 mt-1">
                        19:54 ✓✓
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Human-in-the-Loop Action Bar */}
            <div className="mt-5 border-t border-slate-800 pt-4">
              {isDispatched ? (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-center">
                  <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="h-5 w-5" />
                    SURAT TUGAS DISPACHED & AKTIF
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">
                    Disetujui oleh: <strong>Operator Sentra Budi S. (NIP: 19890112...)</strong>
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Unit Harum-03 telah menerima navigasi otomatis ke lokasi insiden. Notifikasi WA terkirim ke warga.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={handleApproveAndDispatch}
                    className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:opacity-95 hover:shadow-emerald-500/40 active:scale-[0.99]"
                  >
                    <CheckCircle2 className="h-5 w-5 transition-transform group-hover:scale-110" />
                    <span>Approve & Dispatch Tim Lapangan</span>
                  </button>
                  <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">
                    <ShieldAlert className="h-3 w-3 text-sky-400" />
                    <span>Verifikasi Human-in-the-Loop sesuai SOP Kedaruratan Perda 2026</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Official SPT Modal */}
      <SPTModal
        decision={activeDecision}
        isOpen={isSPTModalOpen}
        onClose={() => setIsSPTModalOpen(false)}
      />
    </div>
  );
}
