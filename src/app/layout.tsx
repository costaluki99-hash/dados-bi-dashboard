import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { AiChat } from "@/components/ai-chat";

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
  title: "Análise de Ads",
  description:
    "Dashboard de BI para mídia com visão geral, insights automáticos, correlações e sazonalidade.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${manrope.variable} ${plexMono.variable} antialiased bg-slate-50 text-slate-900`}>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          
          <div className="flex-1 w-full pl-64 transition-all duration-300">
            <main className="h-full overflow-y-auto overflow-x-hidden pt-6 px-6 sm:px-8">
              {children}
            </main>
          </div>
        </div>
        <AiChat />
      </body>
    </html>
  );
}
