"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Tags,
  Settings,
  Moon,
  LogOut,
  Building2,
  Activity,
  Lightbulb,
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const isSettings = pathname?.startsWith("/settings");
  const isInsights = pathname?.startsWith("/insights");
  const isDashboard = pathname === "/" || pathname === "/dashboard";
  const isCampaigns = pathname?.startsWith("/campaigns");
  const isLogin = pathname?.startsWith("/login");

  if (isLogin) {
    return null;
  }

  const navItemClass = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? "bg-emerald-50 text-emerald-700"
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto border-r border-slate-200 bg-white">
      {/* Header / Logo */}
      <div className="flex h-16 shrink-0 items-center gap-2 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <Activity className="h-5 w-5" />
        </div>
        <span className="text-lg font-bold text-slate-900">Análise de Ads</span>
      </div>

      <nav className="flex-1 space-y-8 px-4 py-4">
        {/* Ads Management */}
        <div>
          <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Performance
          </h3>
          <div className="space-y-1">
            <Link href="/" className={navItemClass(isDashboard)}>
              <LayoutDashboard className="h-4 w-4" />
              Overview
            </Link>
            <Link href="/insights" className={navItemClass(isInsights)}>
              <Lightbulb className="h-4 w-4" />
              Insights IA
            </Link>
            <Link href="/campaigns" className={navItemClass(isCampaigns)}>
              <Building2 className="h-4 w-4" />
              Campanhas
            </Link>
            <div className={navItemClass(false)}>
              <Users className="h-4 w-4" />
              Públicos & Conjuntos
            </div>
            <div className={navItemClass(false)}>
              <Tags className="h-4 w-4" />
              Criativos
            </div>
          </div>
        </div>

        {/* System */}
        <div>
          <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Sistema
          </h3>
          <div className="space-y-1">
            <Link href="/settings" className={navItemClass(isSettings)}>
              <Settings className="h-4 w-4" />
              Configurações
            </Link>
            <button className={`${navItemClass(false)} flex w-full justify-between items-center`}>
              <div className="flex items-center gap-3">
                <Moon className="h-4 w-4" />
                Modo Escuro
              </div>
              <div className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-200">
                <span className="inline-block h-4 w-4 translate-x-[-8px] rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out" />
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* User profile */}
      <div className="mt-auto border-t border-slate-200 p-4">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
            HN
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-slate-900">
              Harper Nelson
            </p>
            <p className="truncate text-xs text-slate-500">Admin Manager</p>
          </div>
        </div>
        <Link
          href="/login"
          className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Link>
      </div>
    </aside>
  );
}
