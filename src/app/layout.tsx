import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Multi-Agent Public Policy & Urban Incident Coordinator",
  description:
    "Sistem orkestrasi multi-agen otonom untuk klasifikasi insiden perkotaan, penalaran kebijakan (RAG), optimasi dampak spasial-cuaca, dan verifikasi mandiri (Human-in-the-Loop).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-sky-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
