# Multi-Agent Public Policy & Urban Incident Coordinator (Frontend MVP)

Sistem antarmuka cerdas berbasis **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Leaflet.js** untuk mengorkestrasi 4 agen AI otonom dalam penanganan aduan masyarakat dan insiden perkotaan.

---

## 🚀 Fitur Utama Frontend (Siap Demo Hackathon)

1. **Panel 1: Portal Laporan Warga (LaporWarga AI)**
   - Form input ramah warga dengan dukungan bahasa non-baku/gaul/daerah.
   - Pilihan preset skenario krisis instan (*Jalan Amblas Pasar, Pohon Tumbang Kabel Listrik, Banjir Lumpur, Kabel Semrawut Sekolah*).
   - Pratinjau foto dengan deteksi objek Computer Vision (Bounding Box).
   - Pemilih koordinat GPS interaktif dengan peta Leaflet.

2. **Panel 2: Live Agent Orchestration Console (Nilai Jual Utama)**
   - Visualisasi alur 4 agen spesialis:
     - **Agen 1: Intake & Multimodal Triage Agent** (Konversi teks bebas ke JSON & Visi Komputer).
     - **Agen 2: Policy & Jurisdiction Reasoning Agent** (Penalaran kewenangan RAG Perda/Kepwal).
     - **Agen 3: Impact & Resource Optimizer Agent** (API Cuaca BMKG & Kalkulasi Urgensi P1–P4).
     - **Agen 4: Action & Critic Agent** (Audit Mandiri / Self-Correction & Drafting SPT).
   - Streaming terminal log waktu-nyata dengan filter per-agen.
   - Kontrol kecepatan simulasi (0.5x, 1x, 2x) dan JSON inspector untuk juri teknis.

3. **Panel 3: Executive Decision & Heatmap Dashboard**
   - Peta sebaran insiden kota dengan radius dampak dan indikator prioritas (P1–P4).
   - **Kartu Keputusan Cerdas**: Ringkasan instansi pelaksana, konteks cuaca, dan unit lapangan terdekat.
   - **Rantai Penalaran (*Reasoning Trace*)**: Kutipan Perda & Kepwal yang sah hasil RAG.
   - **Draf Resmi Surat Perintah Tugas (SPT)**: Tampilan kop surat resmi dan tombol cetak/PDF.
   - **Pratinjau Notifikasi Warga**: Balasan WhatsApp empati otomatis.
   - **Human-in-the-Loop**: Tombol *"Approve & Dispatch Unit"* dengan efek selebrasi konfeti.

4. **Tampilan Live Demo Split View**:
   - Memadukan ketiga panel dalam satu alur terpadu untuk presentasi panggung tanpa perlu berpindah-pindah tab.

---

## 🛠 Cara Menjalankan Frontend

Proyek tersimpan di direktori:
```bash
/Users/rendialfian/.gemini/antigravity/scratch/urban-incident-coordinator
```

Jalankan server pengembangan:
```bash
cd /Users/rendialfian/.gemini/antigravity/scratch/urban-incident-coordinator
npm run dev
```
Buka browser di: [http://localhost:3000](http://localhost:3000)

---

## 🤝 Panduan untuk Teman Backend (FastAPI / LangGraph)

Frontend ini sudah dilengkapi dengan **Backend Integration Bridge**:
- Secara default berjalan dalam mode **Simulasi SSE Bawaan** (dapat didemokan secara offline).
- Untuk menghubungkan backend teman Anda, klik ikon **Settings (⚙)** di pojok kanan atas navbar dan masukkan URL server backend (misal: `http://localhost:8000`).

### Endpoint yang Diharapkan oleh Frontend:
1. `GET /health`
   - Response: `{"status": "ok"}`
2. `GET /api/stream?incident_id={id}` (Server-Sent Events / SSE)
   - Mengirim event JSON per baris log:
     ```json
     {
       "type": "log",
       "log": {
         "id": "log-1",
         "agentRole": "triage",
         "agentName": "Intake Agent",
         "timestamp": "20:00:10",
         "type": "thought",
         "content": "Menganalisis teks warga..."
       }
     }
     ```
   - Event akhir saat keputusan siap:
     ```json
     {
       "type": "decision_ready",
       "decision": { ... MultiAgentDecision object ... }
     }
     ```
