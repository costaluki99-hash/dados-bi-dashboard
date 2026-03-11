import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Iguatemi Intelligence",
  description:
    "Dashboard de BI para mídia com visão geral, insights automáticos, correlações e sazonalidade.",
};

function DiamondIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M14 2L26 14L14 26L2 14L14 2Z"
        fill="#ea580c"
        stroke="#ea580c"
        strokeWidth="1.5"
      />
      <path
        d="M14 7L21 14L14 21L7 14L14 7Z"
        fill="#ffffff"
        fillOpacity="0.3"
      />
    </svg>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${manrope.variable} ${plexMono.variable} antialiased`}
      >
        <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-2.5">
              <DiamondIcon />
              <span className="text-[15px] font-bold tracking-[-0.02em] text-slate-900">
                Iguatemi Intelligence
              </span>
            </Link>
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className="text-sm font-medium text-orange-600"
              >
                Visão Geral
              </Link>
              <span className="cursor-default text-sm text-slate-500">
                Relatórios
              </span>
              <span className="cursor-default text-sm text-slate-500">
                Configurações
              </span>
              <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                LR
              </div>
            </div>
          </div>
        </nav>

        {children}

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <DiamondIcon />
              <p className="text-xs text-slate-500">
                © 2024 Iguatemi Intelligence. Powered by W3 Digital
                Strategy.
              </p>
            </div>
            <div className="flex gap-6 text-xs text-slate-500">
              <span>Termos de Uso</span>
              <span>Privacidade</span>
              <span>Suporte</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
