"use client";

import React from "react";
import { Printer, X, ShieldCheck, FileCheck2 } from "lucide-react";
import { MultiAgentDecision } from "@/types";

interface SPTModalProps {
  decision: MultiAgentDecision;
  isOpen: boolean;
  onClose: () => void;
}

export default function SPTModal({ decision, isOpen, onClose }: SPTModalProps) {
  if (!isOpen) return null;

  const { draftSPT, legalBases, allocatedTeam, primaryAgency } = decision;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        {/* Header Controls */}
        <div className="flex items-center justify-between rounded-t-xl border-b border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-slate-700 dark:text-blue-400" />
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              Draf Resmi: Surat Perintah Tugas (SPT) Otomatis
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Official Document Paper Preview (kept crisp paper-white for print fidelity) */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-white p-8 font-serif text-xs leading-relaxed text-slate-900">
          <div className="border-b-2 border-blue-600 pb-4 text-center">
            <h2 className="text-sm font-bold uppercase tracking-widest">
              Pemerintah Kota Administrasi
            </h2>
            <h1 className="text-base font-extrabold uppercase text-slate-900">
              {primaryAgency.name}
            </h1>
            <p className="mt-0.5 font-sans text-[10px] text-slate-600">
              Sentra Operasi & Tanggap Darurat Infrastruktur Publik Terpadu
            </p>
          </div>

          <div className="text-center">
            <h3 className="text-sm font-bold uppercase underline">
              Surat Perintah Tugas (SPT)
            </h3>
            <p className="font-sans text-[11px] font-medium text-slate-700">
              Nomor: {draftSPT.sptNumber}
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-sans text-[11px] font-bold">Dasar Hukum:</span>
            <ol className="list-decimal space-y-0.5 pl-5 text-[11px]">
              {legalBases.map((lb, i) => (
                <li key={i}>
                  <strong>
                    {lb.regulation} {lb.article}
                  </strong>
                  : {lb.summary}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-1">
            <span className="font-sans text-[11px] font-bold">Memerintahkan Kepada:</span>
            <div className="space-y-1 rounded border border-slate-300 bg-slate-50 p-2.5 font-sans text-[11px]">
              <div>
                <strong>Unit Pelaksana:</strong> {allocatedTeam.teamName} (
                {allocatedTeam.personnelCount} Personel)
              </div>
              <div>
                <strong>Penanggung Jawab Lapangan:</strong> {draftSPT.assignedTeam}
              </div>
              <div>
                <strong>Kontak / Pos Pantau:</strong> {allocatedTeam.contactNumber} &middot;{" "}
                {allocatedTeam.currentLocation}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <span className="font-sans text-[11px] font-bold">Untuk Melaksanakan:</span>
            <p className="rounded border border-slate-200 bg-amber-50 p-2.5 text-[11px] text-slate-800">
              {draftSPT.mission}
            </p>
          </div>

          <div className="font-sans text-[11px]">
            <p>
              Tugas ini harus diselesaikan dalam kurun waktu maksimal{" "}
              <strong>{draftSPT.slaHours} Jam</strong> sejak surat perintah ini diverifikasi oleh
              Sentra Komando.
            </p>
          </div>

          <div className="flex justify-end pt-6 font-sans">
            <div className="w-64 space-y-1 text-center">
              <p className="text-[11px]">{draftSPT.date}</p>
              <p className="text-[11px] font-semibold">{draftSPT.signatoryPosition}</p>
              <div className="my-3 flex justify-center">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-600 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />
                  TERVERIFIKASI DIGITAL OTONOM
                </span>
              </div>
              <p className="text-xs font-bold underline">{draftSPT.signatory}</p>
              <p className="text-[10px] text-slate-500">NIP. 19740518 199903 1 004</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
