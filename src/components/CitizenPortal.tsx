"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Camera,
  Send,
  CheckCircle2,
  Image as ImageIcon,
  LocateFixed,
} from "lucide-react";
import { AuthSession, IncidentReport, ScenarioPreset } from "@/types";
import { SCENARIO_PRESETS } from "@/lib/mockData";

const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });

interface CitizenPortalProps {
  session?: AuthSession;
  onSubmitReport: (report: IncidentReport) => void;
  isSubmitting?: boolean;
}

export default function CitizenPortal({
  session,
  onSubmitReport,
  isSubmitting = false,
}: CitizenPortalProps) {
  const defaultPreset = SCENARIO_PRESETS[0];

  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset.id);
  const [title, setTitle] = useState(defaultPreset.title);
  const [rawText, setRawText] = useState(defaultPreset.rawText);
  const [photoUrl, setPhotoUrl] = useState(defaultPreset.photoUrl);
  const [category, setCategory] = useState<IncidentReport["category"]>(defaultPreset.category);
  const [citizenName, setCitizenName] = useState(session?.name || "Rian Hendrawan");
  const [citizenPhone, setCitizenPhone] = useState(session?.phone || "0812-9844-3211");
  const [location, setLocation] = useState(defaultPreset.location);
  const [previewBoundingBox, setPreviewBoundingBox] = useState(
    session?.role !== "warga"
  );

  useEffect(() => {
    if (session) {
      setCitizenName(session.name);
      setCitizenPhone(session.phone);
      setPreviewBoundingBox(session.role !== "warga");
    }
  }, [session]);

  const handleSelectPreset = (preset: ScenarioPreset) => {
    setSelectedPresetId(preset.id);
    setTitle(preset.title);
    setRawText(preset.rawText);
    setPhotoUrl(preset.photoUrl);
    setCategory(preset.category);
    setLocation(preset.location);
  };

  const handleLocationPick = (lat: number, lng: number) => {
    setLocation((prev) => ({
      ...prev,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
      address: `Titik GPS Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReport: IncidentReport = {
      id: `INC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title || `Laporan ${category} - ${location.subdistrict}`,
      citizenName,
      citizenPhone,
      reporterEmail: session?.email,
      rawText,
      photoUrl,
      category,
      location,
      timestamp: "Baru saja",
      status: "DIPROSES_AGEN",
    };
    onSubmitReport(newReport);
  };

  const isPetugas = session?.role === "petugas";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Contoh Laporan Cepat (Simulasi)
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Klik salah satu untuk mengisi form otomatis
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`flex flex-col rounded-lg border p-3 text-left transition-colors ${
                selectedPresetId === preset.id
                  ? "border-blue-600 bg-slate-50 shadow-sm dark:border-blue-500 dark:bg-slate-800"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                  {preset.badge}
                </span>
                {selectedPresetId === preset.id && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-slate-900 dark:text-blue-400" />
                )}
              </div>
              <span className="mt-1 line-clamp-1 text-xs font-semibold text-slate-900 dark:text-white">
                {preset.title}
              </span>
              <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-500 dark:text-slate-400">
                &ldquo;{preset.rawText}&rdquo;
              </p>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-900 dark:text-slate-100">
                <Camera className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                Bukti Foto Kejadian
              </label>
              {isPetugas && (
                <button
                  type="button"
                  onClick={() => setPreviewBoundingBox(!previewBoundingBox)}
                  className={`rounded border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                    previewBoundingBox
                      ? "border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {previewBoundingBox ? "Visi Komputer AI On" : "Tampilkan AI Box"}
                </button>
              )}
            </div>

            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
              <img
                src={photoUrl}
                alt="Bukti Laporan Warga"
                className="h-full w-full object-cover"
              />

              {isPetugas && previewBoundingBox && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative h-2/3 w-3/5 rounded border-2 border-emerald-500 bg-emerald-500/10 shadow-sm">
                    <span className="absolute -top-5 left-0 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                      JALAN_AMBLAS (94.2%)
                    </span>
                    <span className="absolute -bottom-5 right-0 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-700 shadow-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                      Diam: ±1.5m
                    </span>
                  </div>
                </div>
              )}

              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded border border-slate-200 bg-white/95 px-2 py-1 text-[10px] font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200">
                <ImageIcon className="h-3 w-3 text-slate-600 dark:text-slate-300" />
                Kamera Terverifikasi
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="URL Gambar / Foto Bukti"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:bg-blue-600"
              />
              <button
                type="button"
                onClick={() =>
                  setPhotoUrl(
                    "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"
                  )
                }
                className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h4 className="mb-3 text-xs font-semibold uppercase text-slate-900 dark:text-slate-100">
              Identitas Pelapor
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:bg-blue-600"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  No. WhatsApp / SMS
                </label>
                <input
                  type="text"
                  value={citizenPhone}
                  onChange={(e) => setCitizenPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:bg-blue-600"
                />
              </div>
            </div>
            <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
              *Pelapor otomatis menerima notifikasi WhatsApp setelah laporan diverifikasi.
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div>
              <label className="text-xs font-semibold uppercase text-slate-900 dark:text-slate-100">
                Kategori Laporan
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    "Infrastruktur",
                    "Bencana",
                    "Lingkungan",
                    "Listrik/Utilitas",
                    "Lalu Lintas",
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      category === cat
                        ? "border border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase text-slate-900 dark:text-slate-100">
                  Uraian Laporan (Bahasa Bebas / Santai)
                </label>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Bahasa sehari-hari tetap terbaca AI
                </span>
              </div>
              <textarea
                rows={3}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Tuliskan keluhan atau laporan Anda secara bebas..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:bg-blue-600"
                required
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-900 dark:text-slate-100">
                  <LocateFixed className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                  Titik Lokasi Kejadian (GPS)
                </label>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Klik di peta untuk mengubah pin
                </span>
              </div>

              <div className="mb-2">
                <input
                  type="text"
                  value={location.address}
                  onChange={(e) =>
                    setLocation((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:bg-blue-600"
                  placeholder="Alamat patokan..."
                />
              </div>

              <LeafletMap
                mode="picker"
                center={[location.latitude, location.longitude]}
                zoom={14}
                onPickLocation={handleLocationPick}
                height="220px"
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Lat: {location.latitude} &middot; Lng: {location.longitude}
                </span>
                <span>
                  {location.subdistrict}, {location.city}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Mengirim Laporan...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {isPetugas
                        ? "Kirim Laporan & Mulai Orkestrasi 4 Agen"
                        : "Kirim Laporan Sekarang"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
