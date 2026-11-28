"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Plus,
  Building2,
  Loader2,
} from "lucide-react";
import { AuthSession, IncidentReport } from "@/types";

interface CitizenReportsViewProps {
  session: AuthSession;
  incidents: IncidentReport[];
  onCreateNewReport: () => void;
}

const STATUS_BADGES: Record<
  IncidentReport["status"],
  { label: string; className: string; stepIndex: number }
> = {
  DITERIMA: {
    label: "Laporan Diterima",
    className:
      "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    stepIndex: 0,
  },
  DIPROSES_AGEN: {
    label: "Sedang Diverifikasi AI",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    stepIndex: 1,
  },
  MENUNGGU_VERIFIKASI: {
    label: "Ditinjau Petugas Kota",
    className:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
    stepIndex: 2,
  },
  DISPATCHED: {
    label: "Tim Lapangan Meluncur",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    stepIndex: 3,
  },
  SELESAI: {
    label: "Selesai Ditangani",
    className:
      "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-200",
    stepIndex: 4,
  },
};

export default function CitizenReportsView({
  session,
  incidents,
  onCreateNewReport,
}: CitizenReportsViewProps) {
  const visibleIncidents =
    session.role === "petugas"
      ? incidents
      : incidents.filter(
          (inc) =>
            inc.reporterEmail === session.email ||
            inc.citizenName.toLowerCase() === session.name.toLowerCase() ||
            inc.id === "INC-2026-0891"
        );

  const steps = ["Diterima", "Verifikasi AI", "Tinjauan Dinas", "Tim Meluncur", "Selesai"];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Riwayat & Status Laporan ({visibleIncidents.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pantau perkembangan laporan secara real-time hingga tim lapangan tiba di lokasi.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNewReport}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Buat Laporan Baru</span>
        </button>
      </div>

      {visibleIncidents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Belum ada laporan dari akun Anda.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Klik tombol &ldquo;Buat Laporan Baru&rdquo; untuk melaporkan masalah di sekitar Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleIncidents.map((inc) => {
            const badge = STATUS_BADGES[inc.status];

            return (
              <div
                key={inc.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <img
                        src={inc.photoUrl}
                        alt={inc.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {inc.id}
                        </span>
                        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {inc.category}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock className="h-3 w-3" />
                          {inc.timestamp}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                        {inc.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        &ldquo;{inc.rawText}&rdquo;
                      </p>
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {inc.location.address} ({inc.location.subdistrict}, {inc.location.city})
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}
                  >
                    {inc.status === "DIPROSES_AGEN" ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {badge.label}
                  </span>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="grid grid-cols-5 gap-1.5">
                    {steps.map((step, idx) => {
                      const reached = idx <= badge.stepIndex;
                      return (
                        <div key={step} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              reached
                                ? "bg-emerald-600 dark:bg-emerald-500"
                                : "bg-slate-200 dark:bg-slate-800"
                            }`}
                          />
                          <p
                            className={`text-[10px] font-medium ${
                              reached
                                ? "text-slate-800 dark:text-slate-200"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      <Building2 className="h-3.5 w-3.5" />
                      <span>Instansi Penanggung Jawab</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {inc.assignedAgencySummary ||
                        (inc.status === "DIPROSES_AGEN"
                          ? "Sistem sedang memetakan dinas berwenang..."
                          : "Dinas Bina Marga & Sumber Daya Air (PUPR Kota) + Dishub")}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Pesan Status Resmi</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {inc.citizenFeedback ||
                        (inc.status === "DISPATCHED"
                          ? "Tim Unit Reaksi Cepat sedang meluncur ke lokasi Anda (estimasi 18 menit)."
                          : inc.status === "SELESAI"
                          ? "Penanganan di lapangan telah selesai dilakukan. Terima kasih atas laporannya."
                          : "Laporan Anda telah masuk antrean prioritas dan sedang ditinjau petugas.")}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

