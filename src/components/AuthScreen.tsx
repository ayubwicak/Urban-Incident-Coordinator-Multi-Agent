"use client";

import React, { useState } from "react";
import {
  Building2,
  User,
  ShieldCheck,
  LogIn,
  UserPlus,
  Sun,
  Moon,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { AuthSession, UserRole } from "@/types";
import {
  DEMO_ACCOUNTS,
  loginAsDemoRole,
  loginWithCredentials,
  registerAccount,
} from "@/lib/auth";

interface AuthScreenProps {
  onAuthenticated: (session: AuthSession) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export default function AuthScreen({
  onAuthenticated,
  theme,
  onToggleTheme,
}: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [regRole, setRegRole] = useState<UserRole>("warga");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regUnit, setRegUnit] = useState("");
  const [regNip, setRegNip] = useState("");

  const [error, setError] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginWithCredentials(loginEmail, loginPassword);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthenticated(res.session);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerAccount({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      role: regRole,
      unit: regUnit,
      nip: regNip,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthenticated(res.session);
  };

  const handleQuickDemo = (role: UserRole) => {
    setError(null);
    const session = loginAsDemoRole(role);
    onAuthenticated(session);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 px-4 py-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-blue-600 text-white dark:border-slate-700 dark:bg-blue-600">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Urban Coordinator
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Multi-Agent Public Policy & Urban Incident Coordinator
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span>{theme === "dark" ? "Tema Terang" : "Tema Gelap"}</span>
        </button>
      </div>

      <div className="mx-auto my-8 grid w-full max-w-5xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-2">
            <span className="inline-block rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Sistem Layanan Publik & Komando Darurat Kota
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Masuk sesuai peran Anda
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Platform ini memisahkan hak akses antara <strong>Warga (Pelapor)</strong> dan{" "}
              <strong>Petugas (Operator Pemerintah)</strong> agar alur pengaduan publik dan
              orkestrasi multi-agen berjalan aman dan terstruktur.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <User className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                <span>Peran: Warga</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Kirim laporan insiden (foto, keluhan bebas, & pin GPS)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Pantau progres penanganan & balasan WhatsApp resmi</span>
                </li>
                <li className="pt-1 text-[10px] text-slate-400 dark:text-slate-500">
                  *Tidak dapat mengakses konsol agen internal & dispatch.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Peran: Petugas</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Akses penuh seluruh fitur (Portal, Konsol 4 Agen, Peta)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Audit RAG, cetak SPT, & Approve Dispatch (Human-in-the-Loop)</span>
                </li>
                <li className="pt-1 text-[10px] text-slate-400 dark:text-slate-500">
                  *Termasuk konfigurasi koneksi backend FastAPI.
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Akses Cepat Demo Hackathon (1-Klik)
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleQuickDemo("warga")}
                className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-blue-600 hover:bg-white dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <User className="h-3.5 w-3.5" />
                  Masuk sebagai Warga
                </span>
                <span className="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {DEMO_ACCOUNTS[0].email}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo("petugas")}
                className="flex flex-col rounded-lg border border-blue-600 bg-blue-600 p-3 text-left text-white transition-colors hover:bg-blue-700 dark:border-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Masuk sebagai Petugas
                </span>
                <span className="mt-0.5 font-mono text-[10px] text-slate-300 dark:text-blue-100">
                  {DEMO_ACCOUNTS[1].email}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Masuk (Login)
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Daftar (Register)
              </button>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="warga@demo.id atau petugas@pemkot.go.id"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-500 dark:focus:bg-blue-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 pr-9 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-slate-500 dark:focus:bg-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                    Password akun demo: <code className="font-mono">password123</code>
                  </p>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Masuk ke Sistem</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Pilih Jenis Akun (Role)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegRole("warga")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                        regRole === "warga"
                          ? "border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                      }`}
                    >
                      <User className="h-3.5 w-3.5" />
                      <span>Warga</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegRole("petugas")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                        regRole === "petugas"
                          ? "border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Petugas</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Contoh: Siti Aminah"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      No. WhatsApp
                    </label>
                    <input
                      type="text"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                {regRole === "petugas" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Unit / Dinas
                      </label>
                      <input
                        type="text"
                        value={regUnit}
                        onChange={(e) => setRegUnit(e.target.value)}
                        placeholder="Dinas PUPR / Dishub"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        NIP (Opsional)
                      </label>
                      <input
                        type="text"
                        value={regNip}
                        onChange={(e) => setRegNip(e.target.value)}
                        placeholder="1990xxxx..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Kata Sandi (Min. 6 karakter)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Buat kata sandi"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Daftar & Masuk sebagai {regRole === "warga" ? "Warga" : "Petugas"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl text-center text-[11px] text-slate-400 dark:text-slate-500">
        Multi-Agent Public Policy & Urban Incident Coordinator &middot; Demo Session Auth
      </div>
    </div>
  );
}

