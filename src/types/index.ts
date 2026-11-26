export type PriorityLevel = "P1" | "P2" | "P3" | "P4";

export interface IncidentReport {
  id: string;
  title: string;
  citizenName: string;
  citizenPhone: string;
  rawText: string;
  photoUrl: string;
  category: "Infrastruktur" | "Bencana" | "Lingkungan" | "Listrik/Utilitas" | "Lalu Lintas";
  location: {
    address: string;
    latitude: number;
    longitude: number;
    subdistrict: string;
    city: string;
  };
  timestamp: string;
  status: "DITERIMA" | "DIPROSES_AGEN" | "MENUNGGU_VERIFIKASI" | "DISPATCHED" | "SELESAI";
}

export type AgentRole = 
  | "triage"
  | "policy"
  | "optimizer"
  | "critic";

export interface AgentLog {
  id: string;
  agentRole: AgentRole;
  agentName: string;
  timestamp: string;
  type: "thought" | "tool_call" | "tool_result" | "critic_audit" | "final_decision";
  content: string;
  meta?: Record<string, unknown>;
}

export interface AgentState {
  role: AgentRole;
  name: string;
  title: string;
  status: "idle" | "running" | "completed" | "flagged";
  progress: number; // 0 - 100
  currentActivity: string;
  logs: AgentLog[];
  metrics?: Record<string, string | number>;
}

export interface MultiAgentDecision {
  incidentId: string;
  detectedObjects: string[];
  severity: "Rendah" | "Sedang" | "Tinggi" | "Kritis";
  urgencyScore: number; // 0 - 100
  priorityLevel: PriorityLevel;
  primaryAgency: {
    code: string;
    name: string;
    reason: string;
  };
  supportAgencies: Array<{
    code: string;
    name: string;
    task: string;
  }>;
  legalBases: Array<{
    regulation: string;
    article: string;
    summary: string;
  }>;
  spatialAndWeatherContext: {
    weatherSummary: string;
    rainProbability: string;
    vitalFacilityNearby: string;
    distanceToFacilityMeters: number;
  };
  allocatedTeam: {
    teamId: string;
    teamName: string;
    personnelCount: number;
    currentLocation: string;
    distanceKm: number;
    etaMinutes: number;
    contactNumber: string;
  };
  criticAudit: {
    sopCompliance: boolean;
    workloadConflict: boolean;
    budgetApproved: boolean;
    correctionNote: string;
    confidenceScore: number; // 0 - 100
  };
  draftSPT: {
    sptNumber: string;
    date: string;
    signatory: string;
    signatoryPosition: string;
    assignedTeam: string;
    mission: string;
    slaHours: number;
  };
  citizenResponseDraft: {
    recipient: string;
    channel: "WhatsApp" | "SMS" | "Aplikasi Lapor";
    message: string;
  };
}

export interface ScenarioPreset {
  id: string;
  title: string;
  badge: string;
  description: string;
  rawText: string;
  photoUrl: string;
  category: IncidentReport["category"];
  location: IncidentReport["location"];
  expectedPriority: PriorityLevel;
}
