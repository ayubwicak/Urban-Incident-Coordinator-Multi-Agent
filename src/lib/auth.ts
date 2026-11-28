import { AuthSession, UserAccount, UserRole } from "@/types";

const USERS_STORAGE_KEY = "urban-coordinator-users-v1";
const SESSION_STORAGE_KEY = "urban-coordinator-session-v1";

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: "usr-warga-01",
    name: "Rian Hendrawan",
    email: "warga@demo.id",
    phone: "0812-9844-3211",
    role: "warga",
    password: "password123",
  },
  {
    id: "usr-petugas-01",
    name: "Budi Santoso",
    email: "petugas@pemkot.go.id",
    phone: "0811-2233-4455",
    role: "petugas",
    password: "password123",
    unit: "Operator Sentra Komando (Dinas PUPR & Kominfo)",
    nip: "19890112 201503 1 002",
  },
];

function stripPassword(user: UserAccount): AuthSession {
  const { password: _password, ...session } = user;
  void _password;
  return session;
}

export function getStoredUsers(): UserAccount[] {
  if (typeof window === "undefined") return DEMO_ACCOUNTS;
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEMO_ACCOUNTS));
      return DEMO_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as UserAccount[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_ACCOUNTS;
  } catch {
    return DEMO_ACCOUNTS;
  }
}

export function getCurrentSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

export function loginWithCredentials(
  email: string,
  password: string
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getStoredUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!found) {
    return { ok: false, error: "Email belum terdaftar. Silakan daftar akun terlebih dahulu." };
  }
  if (found.password !== password) {
    return { ok: false, error: "Kata sandi salah. Coba periksa kembali." };
  }

  const session = stripPassword(found);
  saveSession(session);
  return { ok: true, session };
}

export function loginAsDemoRole(role: UserRole): AuthSession {
  const users = getStoredUsers();
  const demo =
    users.find((u) => u.role === role) ||
    DEMO_ACCOUNTS.find((u) => u.role === role)!;
  const session = stripPassword(demo);
  saveSession(session);
  return session;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  unit?: string;
  nip?: string;
}

export function registerAccount(
  payload: RegisterPayload
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const normalizedEmail = payload.email.trim().toLowerCase();
  if (!payload.name.trim() || !normalizedEmail || !payload.password.trim()) {
    return { ok: false, error: "Nama, email, dan kata sandi wajib diisi." };
  }
  if (payload.password.length < 6) {
    return { ok: false, error: "Kata sandi minimal 6 karakter." };
  }

  const users = getStoredUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: "Email ini sudah terdaftar. Silakan gunakan tab Masuk." };
  }

  const newUser: UserAccount = {
    id: `usr-${payload.role}-${Date.now()}`,
    name: payload.name.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim() || "0812-0000-0000",
    role: payload.role,
    password: payload.password,
    unit: payload.role === "petugas" ? payload.unit?.trim() || "Operator Sentra Pemkot" : undefined,
    nip: payload.role === "petugas" ? payload.nip?.trim() || "19900101 202001 1 001" : undefined,
  };

  const updatedUsers = [...users, newUser];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
  }

  const session = stripPassword(newUser);
  saveSession(session);
  return { ok: true, session };
}

