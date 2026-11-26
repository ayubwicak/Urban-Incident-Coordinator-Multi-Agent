"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import {
  Camera,
  Sparkles,
  Send,
  CheckCircle2,
  Image as ImageIcon,
  LocateFixed,
} from "lucide-react";
import { IncidentReport, ScenarioPreset } from "@/types";
import { SCENARIO_PRESETS } from "@/lib/mockData";

// Dynamically load LeafletMap for client-side rendering
const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });

interface CitizenPortalProps {
  onSubmitReport: (report: IncidentReport) => void;
  isSubmitting?: boolean;
}

export default function CitizenPortal({
  onSubmitReport,
  isSubmitting = false,
}: CitizenPortalProps) {
  const defaultPreset = SCENARIO_PRESETS[0];

  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset.id);
  const [title, setTitle] = useState(defaultPreset.title);
  const [rawText, setRawText] = useState(defaultPreset.rawText);
  const [photoUrl, setPhotoUrl] = useState(defaultPreset.photoUrl);
  const [category, setCategory] = useState<IncidentReport["category"]>(defaultPreset.category);
  const [citizenName, setCitizenName] = useState("Rian Hendrawan");
  const [citizenPhone, setCitizenPhone] = useState("0812-9844-3211");
  const [location, setLocation] = useState(defaultPreset.location);
  const [previewBoundingBox, setPreviewBoundingBox] = useState(true);

  // Apply a preset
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
      title,
      citizenName,
      citizenPhone,
      rawText,
      photoUrl,
      category,
      location,
      timestamp: "Baru saja",
      status: "DIPROSES_AGEN",
    };
    onSubmitReport(newReport);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner: Quick Demo Presets */}
      <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-950/60 via-slate-900 to-indigo-950/60 p-4 shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-400" />
            <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
              Pilih Skenario Demo Instan (Hackathon Presets)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">Klik salah satu untuk mengisi form otomatis</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`group flex flex-col rounded-xl border p-2.5 text-left transition-all ${
                selectedPresetId === preset.id
                  ? "border-sky-500 bg-sky-500/15 shadow-md shadow-sky-500/10"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-800/80"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-sky-400">{preset.badge}</span>
                {selectedPresetId === preset.id && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                )}
              </div>
              <span className="mt-1 line-clamp-1 text-xs font-medium text-slate-200 group-hover:text-white">
                {preset.title}
              </span>
              <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-400">
                &ldquo;{preset.rawText}&rdquo;
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form Layout */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Photo & Vision Preview (5 cols) */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase">
                <Camera className="h-4 w-4 text-sky-400" />
                Bukti Foto Kejadian
              </label>
              <button
                type="button"
                onClick={() => setPreviewBoundingBox(!previewBoundingBox)}
                className={`text-[10px] font-medium px-2 py-0.5 rounded border transition-all ${
                  previewBoundingBox
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                    : "border-slate-700 text-slate-400 hover:text-slate-300"
                }`}
              >
                {previewBoundingBox ? "Visi Komputer AI Aktif" : "Sembunyikan AI Box"}
              </button>
            </div>

            {/* Photo Preview Container */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              <img
                src={photoUrl}
                alt="Bukti Laporan Warga"
                className="h-full w-full object-cover"
              />

              {/* Simulated Computer Vision Bounding Box Overlay */}
              {previewBoundingBox && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="relative border-2 border-emerald-400/90 bg-emerald-500/10 w-3/5 h-2/3 rounded-lg shadow-lg backdrop-blur-[1px]">
                    <span className="absolute -top-6 left-0 rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950 shadow">
                      JALAN_AMBLAS (Conf: 94.2%)
                    </span>
                    <span className="absolute -bottom-5 right-0 rounded bg-slate-900/90 px-1.5 py-0.5 text-[9px] text-slate-300 border border-slate-700">
                      Est. Diam: ±1.5m
                    </span>
                  </div>
                </div>
              )}

              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-slate-950/80 px-2 py-1 text-[10px] text-slate-300 backdrop-blur-sm">
                <ImageIcon className="h-3 w-3 text-sky-400" />
                Kamera Smartphone Terverifikasi
              </div>
            </div>

            {/* Change Photo URL or Quick Toggle */}
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="URL Gambar / Foto Bukti"
                className="w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setPhotoUrl(
                    "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"
                  )
                }
                className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
                title="Reset Foto Default"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Citizen Reporter Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl">
            <h4 className="mb-3 text-xs font-semibold text-slate-300 uppercase">
              Identitas Pelapor (Warga)
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400">Nama Lengkap</label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">No. WhatsApp / SMS</label>
                <input
                  type="text"
                  value={citizenPhone}
                  onChange={(e) => setCitizenPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
            <p className="mt-2 text-[10px] text-slate-500">
              *Nomor akan menerima notifikasi status otomatis via WhatsApp setelah diverifikasi.
            </p>
          </div>
        </div>

        {/* Right Column: Complaint Text, Category, and Map (7 cols) */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4">
            {/* Category Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase">
                Kategori Laporan (Opsional)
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
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                      category === cat
                        ? "border border-sky-500 bg-sky-500/20 text-sky-300"
                        : "border border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Raw Complaint Text (The informal Indonesian text) */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase">
                  Uraian Laporan Warga (Bahasa Bebas / Santai)
                </label>
                <span className="text-[10px] text-emerald-400">
                  ✨ Agen AI mentolerir bahasa gaul/singkatan
                </span>
              </div>
              <textarea
                rows={3}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Tuliskan keluhan atau laporan Anda secara bebas..."
                className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950 p-3 text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                required
              />
            </div>

            {/* Location & Interactive Leaflet Map */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase">
                  <LocateFixed className="h-3.5 w-3.5 text-sky-400" />
                  Titik Lokasi Kejadian (GPS)
                </label>
                <span className="text-[10px] text-slate-400">
                  Klik di peta untuk mengubah pin
                </span>
              </div>

              <div className="mb-2 flex items-center gap-2">
                <input
                  type="text"
                  value={location.address}
                  onChange={(e) =>
                    setLocation((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
                  placeholder="Alamat patokan..."
                />
              </div>

              {/* Leaflet Picker Map */}
              <LeafletMap
                mode="picker"
                center={[location.latitude, location.longitude]}
                zoom={14}
                onPickLocation={handleLocationPick}
                height="220px"
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                <span>Lat: {location.latitude} &middot; Lng: {location.longitude}</span>
                <span>Wilayah: {location.subdistrict}, {location.city}</span>
              </div>
            </div>

            {/* Submit CTA */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-600 to-sky-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition-all hover:opacity-95 hover:shadow-sky-500/40 active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Mengirim ke Konsol Multi-Agen...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    <span>Kirim Laporan & Aktifkan 4 Agen Cerdas</span>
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
