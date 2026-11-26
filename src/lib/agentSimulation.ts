import { AgentLog, AgentRole, AgentState, IncidentReport, MultiAgentDecision } from "@/types";
import { MOCK_DECISION_FOR_JALAN_AMBLAS } from "./mockData";

export const INITIAL_AGENT_STATES: AgentState[] = [
  {
    role: "triage",
    name: "Intake & Multimodal Triage Agent",
    title: "Agen 1: Penyaring & Klasifikasi",
    status: "idle",
    progress: 0,
    currentActivity: "Menunggu laporan masuk...",
    logs: [],
    metrics: { "Objek Terdeteksi": "-", "Status Duplikasi": "-" },
  },
  {
    role: "policy",
    name: "Policy & Jurisdiction Reasoning Agent",
    title: "Agen 2: Penalar Regulasi & Kewenangan",
    status: "idle",
    progress: 0,
    currentActivity: "Siaga membedah regulasi...",
    logs: [],
    metrics: { "RAG Retrieval": "-", "Instansi Terpilih": "-" },
  },
  {
    role: "optimizer",
    name: "Impact & Resource Optimizer Agent",
    title: "Agen 3: Penentu Prioritas & Logistik",
    status: "idle",
    progress: 0,
    currentActivity: "Siaga kalkulasi spasial & cuaca...",
    logs: [],
    metrics: { "Urgensi (0-100)": "-", "Tim Terdekat": "-" },
  },
  {
    role: "critic",
    name: "Action & Critic Agent",
    title: "Agen 4: Eksekutor & Verifikator Mandiri",
    status: "idle",
    progress: 0,
    currentActivity: "Siaga audit & drafting SPT...",
    logs: [],
    metrics: { "Audit Mandiri": "-", "Status SPT": "-" },
  },
];

export interface SimulationCallbacks {
  onLog: (log: AgentLog) => void;
  onStateUpdate: (states: AgentState[]) => void;
  onDecisionReady: (decision: MultiAgentDecision) => void;
}

export function runAgentSimulation(
  incident: IncidentReport,
  callbacks: SimulationCallbacks,
  speedMultiplier: number = 1 // 1 = normal (~8-10s demo), 2 = fast, 0.5 = slow
): () => void {
  let isCancelled = false;
  const states: AgentState[] = JSON.parse(JSON.stringify(INITIAL_AGENT_STATES));

  const sleep = (ms: number) =>
    new Promise((resolve) => {
      const timer = setTimeout(resolve, Math.max(50, ms / speedMultiplier));
      if (isCancelled) clearTimeout(timer);
    });

  const pushLog = (
    role: AgentRole,
    type: AgentLog["type"],
    content: string,
    meta?: Record<string, unknown>
  ) => {
    if (isCancelled) return;
    const agent = states.find((a) => a.role === role);
    const log: AgentLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      agentRole: role,
      agentName: agent ? agent.name : role,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour12: false }),
      type,
      content,
      meta,
    };
    if (agent) {
      agent.logs.push(log);
    }
    callbacks.onLog(log);
    callbacks.onStateUpdate([...states]);
  };

  const updateAgent = (
    role: AgentRole,
    patch: Partial<AgentState>
  ) => {
    if (isCancelled) return;
    const idx = states.findIndex((a) => a.role === role);
    if (idx !== -1) {
      states[idx] = { ...states[idx], ...patch };
      callbacks.onStateUpdate([...states]);
    }
  };

  // Execution pipeline
  (async () => {
    // ------------------------------------------------------------------------
    // AGENT 1: TRIAGE
    // ------------------------------------------------------------------------
    updateAgent("triage", {
      status: "running",
      progress: 15,
      currentActivity: "Menganalisis teks warga & mengidentifikasi bahasa informal...",
    });
    pushLog("triage", "thought", `Menerima laporan ID: ${incident.id}. Teks input: "${incident.rawText}"`);
    await sleep(700);

    pushLog(
      "triage",
      "tool_call",
      `vision_detect_damage(image_url: "${incident.photoUrl.slice(0, 40)}...")`
    );
    await sleep(900);

    pushLog(
      "triage",
      "tool_result",
      `Visi Komputer terkonfirmasi: Terdeteksi 'Jalan Amblas / Kerusakan Aspal Berlubang' (Confidence: 94.2%). Estimasi diameter: ±1.5 meter, kedalaman: ±15 cm. Terlihat genangan air permukaan.`
    );
    updateAgent("triage", {
      progress: 60,
      currentActivity: "Memindai duplikasi laporan di radius 500m...",
      metrics: { "Objek Terdeteksi": "Amblas ±1.5m (94%)", "Status Duplikasi": "Scanning..." },
    });
    await sleep(800);

    pushLog(
      "triage",
      "tool_call",
      `spatial_duplicate_search(lat: ${incident.location.latitude}, lng: ${incident.location.longitude}, radius_meters: 500)`
    );
    await sleep(600);

    pushLog(
      "triage",
      "tool_result",
      `Hasil: 0 laporan identik dalam radius 500 meter selama 6 jam terakhir. Laporan diverifikasi Unik (Non-Duplikat).`
    );
    updateAgent("triage", {
      status: "completed",
      progress: 100,
      currentActivity: "Triage tuntas. Data terstruktur dikirim ke Agen Regulasi.",
      metrics: { "Objek Terdeteksi": "Amblas ±1.5m (94%)", "Status Duplikasi": "Unik (0 duplikat)" },
    });
    await sleep(600);

    // ------------------------------------------------------------------------
    // AGENT 2: POLICY & JURISDICTION REASONING (RAG)
    // ------------------------------------------------------------------------
    updateAgent("policy", {
      status: "running",
      progress: 20,
      currentActivity: "Melakukan RAG query terhadap basis data Perda & Kepwal...",
    });
    pushLog(
      "policy",
      "thought",
      `Mengevaluasi kewenangan teritorial atas koordinat [${incident.location.latitude}, ${incident.location.longitude}] (${incident.location.address})...`
    );
    await sleep(700);

    pushLog(
      "policy",
      "tool_call",
      `rag_vector_search(query: "kewenangan perbaikan jalan amblas berlubang koridor pasar minggu kota jakarta selatan")`
    );
    await sleep(1000);

    pushLog(
      "policy",
      "tool_result",
      `Dokumen ditemukan:
1. [Perda No. 04/2021] Pasal 18: Ruas Jl. Pasar Minggu berstatus JALAN KOTA, wewenang penuh Pemda tingkat kota/provinsi.
2. [Kepwal No. 88/2023] Tupoksi Dinas PUPR/Bina Marga: Penanganan lubang kritis jalan arteri sekunder.`
    );
    updateAgent("policy", {
      progress: 65,
      currentActivity: "Memecah tugas multi-dinas (Multi-Agency Task Decomposition)...",
      metrics: { "RAG Retrieval": "Perda No. 4/2021", "Instansi Terpilih": "PUPR + Dishub" },
    });
    await sleep(800);

    pushLog(
      "policy",
      "thought",
      `Analisis Lintas Dinas: Karena jalan amblas berada tepat di jalur padat pasar, perbaikan aspal saja tidak cukup. Dinas Perhubungan (Dishub) perlu diikutsertakan untuk rekayasa lalin dan water barrier agar tidak ada pemotor terjatuh sebelum aspal kering.`
    );
    updateAgent("policy", {
      status: "completed",
      progress: 100,
      currentActivity: "Penetapan kewenangan selesai: Dinas PUPR (Utama) & Dishub (Pendukung).",
      metrics: { "RAG Retrieval": "2 Regulasi Sah", "Instansi Terpilih": "Dinas PUPR & Dishub" },
    });
    await sleep(600);

    // ------------------------------------------------------------------------
    // AGENT 3: IMPACT & RESOURCE OPTIMIZER
    // ------------------------------------------------------------------------
    updateAgent("optimizer", {
      status: "running",
      progress: 20,
      currentActivity: "Mengakses API Cuaca BMKG & Data Spasial Fasilitas Vital...",
    });
    pushLog("optimizer", "thought", `Menghitung skor urgensi dinamis berbasis cuaca eksternal dan risiko sekitar...`);
    await sleep(700);

    pushLog(
      "optimizer",
      "tool_call",
      `weather_api_forecast(lat: ${incident.location.latitude}, lng: ${incident.location.longitude}, hours: 3)`
    );
    await sleep(900);

    pushLog(
      "optimizer",
      "tool_result",
      `Prakiraan Cuaca BMKG: Peringatan Dini Hujan Deras dalam 2 Jam ke depan (Probabilitas 85%, intensitas 24 mm/jam). Risiko: Lubang terendam air dan tidak terlihat pengendara.`
    );
    updateAgent("optimizer", {
      progress: 55,
      currentActivity: "Memeriksa kedekatan dengan fasilitas umum vital...",
      metrics: { "Urgensi (0-100)": "88 (Kritis P1)", "Tim Terdekat": "Mencari..." },
    });
    await sleep(800);

    pushLog(
      "optimizer",
      "tool_call",
      `spatial_poi_proximity(lat: ${incident.location.latitude}, lng: ${incident.location.longitude})`
    );
    await sleep(700);

    pushLog(
      "optimizer",
      "tool_result",
      `Titik insiden berjarak 180 meter dari Pasar Tradisional Pasar Minggu dan pintu keluar Terminal Angkot. Volume kendaraan: TINGGI.`
    );
    await sleep(600);

    pushLog(
      "optimizer",
      "tool_call",
      `dispatch_fleet_locator(service_type: "URC_BINA_MARGA", radius_km: 5)`
    );
    await sleep(800);

    pushLog(
      "optimizer",
      "tool_result",
      `Unit Reaksi Cepat ditemukan: Tim Harum-03 (6 personel, 1 pickup coldmix, 1 mini roller) di Pos Pantau Pejaten (Jarak: 2.4 km, Estimasi Waktu Tiba: 18 menit).`
    );
    updateAgent("optimizer", {
      status: "completed",
      progress: 100,
      currentActivity: "Kalkulasi tuntas: Skor Urgensi 88/100 (Prioritas P1 - KRITIS). Tim dialokasikan.",
      metrics: { "Urgensi (0-100)": "88 (P1 Kritis)", "Tim Terdekat": "Tim Harum-03 (2.4 km)" },
    });
    await sleep(600);

    // ------------------------------------------------------------------------
    // AGENT 4: ACTION & CRITIC AGENT (SELF-CORRECTION & DRAFTING)
    // ------------------------------------------------------------------------
    updateAgent("critic", {
      status: "running",
      progress: 25,
      currentActivity: "Menjalankan Self-Correction & Audit Kelayakan SOP...",
    });
    pushLog(
      "critic",
      "thought",
      `Memulai Evaluasi Audit Mandiri:
1. Apakah rujukan Perda No. 4/2021 masih berlaku di database JDIH?
2. Apakah Tim Harum-03 sedang mengerjakan tiket lain atau overload?
3. Apakah anggaran tanggap darurat coldmix pos BTT mencukupi?`
    );
    await sleep(1000);

    pushLog(
      "critic",
      "critic_audit",
      `Hasil Audit Mandiri:
- SOP & Regulasi: VALID (SLA penanganan tanggap darurat < 2 jam).
- Beban Kerja Lapangan: Tim Harum-03 berstatus STANDBY (0 tugas aktif).
- Anggaran: Terverifikasi di bawah Pos Belanja Tidak Terduga (BTT) Dinas PU TA 2026.
Keputusan disetujui tanpa konflik (Confidence: 96%).`
    );
    updateAgent("critic", {
      progress: 70,
      currentActivity: "Menyusun Draf Surat Perintah Tugas (SPT) & Notifikasi Warga...",
      metrics: { "Audit Mandiri": "Lolos (Conf 96%)", "Status SPT": "Drafting..." },
    });
    await sleep(900);

    pushLog(
      "critic",
      "tool_call",
      `generate_official_spt_and_citizen_sms(incident_id: "${incident.id}")`
    );
    await sleep(800);

    pushLog(
      "critic",
      "final_decision",
      `Draf Surat Tugas No. SPT/800/URC-PUPR/XI/2026 dan pesan balasan WhatsApp berhasil disusun. Mengirim Kartu Keputusan ke Meja Operator Human-in-the-Loop.`
    );
    updateAgent("critic", {
      status: "completed",
      progress: 100,
      currentActivity: "Selesai. Menunggu persetujuan pejabat operator (Human-in-the-Loop).",
      metrics: { "Audit Mandiri": "Lolos 100%", "Status SPT": "Siap Diapprove" },
    });

    // Provide final decision
    const finalDecision: MultiAgentDecision = {
      ...MOCK_DECISION_FOR_JALAN_AMBLAS,
      incidentId: incident.id,
    };
    callbacks.onDecisionReady(finalDecision);
  })();

  return () => {
    isCancelled = true;
  };
}
