"use client";

import React, { useState } from "react";
import { X, Server, CheckCircle2, AlertCircle, RefreshCw, Terminal } from "lucide-react";

interface BackendConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendUrl: string;
  setBackendUrl: (url: string) => void;
  isBackendConnected: boolean;
  setIsBackendConnected: (connected: boolean) => void;
  useLiveBackend: boolean;
  setUseLiveBackend: (useLive: boolean) => void;
}

export default function BackendConfigModal({
  isOpen,
  onClose,
  backendUrl,
  setBackendUrl,
  isBackendConnected,
  setIsBackendConnected,
  useLiveBackend,
  setUseLiveBackend,
}: BackendConfigModalProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!isOpen) return null;

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${backendUrl}/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setIsBackendConnected(true);
        setTestResult({ ok: true, msg: "Berhasil terhubung ke FastAPI Backend!" });
      } else {
        setIsBackendConnected(false);
        setTestResult({
          ok: false,
          msg: `Server merespons status ${res.status}. Pastikan endpoint /health aktif.`,
        });
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setIsBackendConnected(false);
      setTestResult({
        ok: false,
        msg: `Gagal tersambung: ${errorMsg}. Pastikan backend Python/FastAPI berjalan di ${backendUrl}.`,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-sky-400" />
            <h3 className="text-sm font-bold text-white">
              Integrasi Backend (FastAPI / LangGraph)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Mode Switcher */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <label className="text-[11px] font-semibold text-slate-400 uppercase block mb-2">
              Pilihan Sumber Data
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUseLiveBackend(false)}
                className={`rounded-lg p-2.5 text-left border transition-all ${
                  !useLiveBackend
                    ? "border-sky-500 bg-sky-500/15 text-white"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="font-bold text-xs text-sky-400">Simulasi SSE Bawaan</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Mandiri untuk presentasi offline tanpa perlu backend running.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setUseLiveBackend(true)}
                className={`rounded-lg p-2.5 text-left border transition-all ${
                  useLiveBackend
                    ? "border-emerald-500 bg-emerald-500/15 text-white"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="font-bold text-xs text-emerald-400">Hubungkan FastAPI Teman</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Streaming SSE live dari LangGraph / CrewAI backend teman Anda.
                </div>
              </button>
            </div>
          </div>

          {/* Backend URL Input */}
          <div>
            <label className="text-slate-300 font-medium block mb-1">
              Base URL FastAPI Server
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="http://localhost:8000"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={testConnection}
                disabled={testing}
                className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
              >
                {testing ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Server className="h-3.5 w-3.5" />
                )}
                <span>Tes Ping</span>
              </button>
            </div>
          </div>

          {/* Test Result Feedback */}
          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-lg p-3 text-xs ${
                testResult.ok
                  ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border border-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              )}
              <span>{testResult.msg}</span>
            </div>
          )}

          {/* Guide for Backend Teammate */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-amber-400" />
              <span>Panduan untuk Teman Backend (FastAPI Endpoint):</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Teman Anda cukup membuat 2 endpoint di FastAPI:
            </p>
            <ul className="list-disc pl-5 text-[10px] text-slate-400 space-y-0.5 font-mono">
              <li>GET /health $\rightarrow$ &#123; &quot;status&quot;: &quot;ok&quot; &#125;</li>
              <li>POST /api/orchestrate $\rightarrow$ Server-Sent Events (SSE) streaming log 4 agen</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-800 p-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400"
          >
            Simpan & Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
