import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Multi-Agent Public Policy & Urban Incident Coordinator",
  description:
    "Sistem koordinasi multi-agen otonom untuk klasifikasi insiden perkotaan, penalaran kebijakan (RAG), optimasi dampak spasial-cuaca, dan verifikasi mandiri.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${manrope.variable} min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-slate-200 selection:text-slate-900 dark:selection:bg-slate-700 dark:selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
