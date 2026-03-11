"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState, useSyncExternalStore } from "react";
import {
  buildDashboardState,
  getDefaultCustomDateRange,
  periodOptions,
  type CampaignRecord,
  type DashboardState,
  type DashboardFilters,
  type InsightItem,
} from "@/lib/dashboard-data";

/* ───────────────────────── types ───────────────────────── */

type ViewMode = "performance" | "adsets";
type DeltaTone = "neutral" | "good" | "warn";

/* ───────────────────────── formatters ──────────────────── */

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const percent = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function formatPercentValue(value: number) {
  return `${percent.format(value)}%`;
}

function formatShortCurrency(value: number) {
  if (value >= 1_000_000) return `R$ ${decimal.format(value / 1_000_000)}M`;
  if (value >= 1_000) return `R$ ${decimal.format(value / 1_000)}k`;
  return currency.format(value);
}

function formatShortNumber(value: number) {
  if (value >= 1_000_000) return `${decimal.format(value / 1_000_000)}M`;
  if (value >= 1_000) return `${decimal.format(value / 1_000)}k`;
  return number.format(value);
}

/* ───────────────────────── helpers ─────────────────────── */

function getPreviewThumbnailUrl(previewUrl: string) {
  if (!previewUrl) return "";
  return `https://image.thum.io/get/width/1200/crop/800/noanimate/${encodeURIComponent(previewUrl)}`;
}

function getCreativeCardImageUrl(previewUrl: string, imageUrl: string) {
  return imageUrl || getPreviewThumbnailUrl(previewUrl);
}

function toneClass(tone: DeltaTone, delta?: number) {
  if (tone === "good") return delta && delta < 0 ? "text-rose-600" : "text-emerald-600";
  if (tone === "warn") return delta && delta < 0 ? "text-emerald-600" : "text-rose-600";
  if (delta === undefined) return "text-slate-500";
  return delta >= 0 ? "text-emerald-600" : "text-rose-600";
}

function deltaBadge(delta: number | undefined) {
  if (delta === undefined || Number.isNaN(delta)) return null;
  const positive = delta >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold ${positive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
    >
      {positive ? "↑" : "↓"} {positive ? "+" : ""}
      {percent.format(delta)}%
    </span>
  );
}

function getPeriodChipLabel(period: string) {
  if (period === "Últimos 30 dias") return "30 dias";
  if (period === "Últimos 90 dias") return "90 dias";
  if (period === "Últimos 180 dias") return "180 dias";
  if (period === "Últimos 365 dias") return "365 dias";
  return "Personalizado";
}

function getChannelBadgeClass(channel: string) {
  const c = channel.toLowerCase();
  if (c.includes("meta") || c.includes("instagram") || c.includes("facebook"))
    return "bg-orange-100 text-orange-700";
  if (c.includes("search") || c.includes("google"))
    return "bg-amber-100 text-amber-800";
  if (c.includes("video") || c.includes("youtube"))
    return "bg-rose-100 text-rose-700";
  if (c.includes("display")) return "bg-teal-100 text-teal-700";
  return "bg-slate-100 text-slate-700";
}

function getInsightMeta(_insight: InsightItem, index: number) {
  const styles = [
    {
      badge: "OPORTUNIDADE",
      badgeClass: "bg-emerald-100 text-emerald-700",
      borderClass: "border-t-emerald-500",
      action: "Aplicar recomendação",
    },
    {
      badge: "ALERTA DE SATURAÇÃO",
      badgeClass: "bg-amber-100 text-amber-700",
      borderClass: "border-t-amber-500",
      action: "Revisar criativos",
    },
    {
      badge: "DESCOBERTA",
      badgeClass: "bg-blue-100 text-blue-700",
      borderClass: "border-t-blue-500",
      action: "Escalar audiência",
    },
  ];
  return styles[index % styles.length];
}

function getCorrelationHighlights(
  correlationMatrix: DashboardState["correlationMatrix"],
) {
  return correlationMatrix
    .flatMap((row) =>
      row.values
        .filter((cell) => cell.metric !== row.metric)
        .filter((cell) => row.metric.localeCompare(cell.metric) < 0)
        .map((cell) => ({
          leftMetric: row.metric,
          rightMetric: cell.metric,
          coefficient: cell.coefficient,
          strength: cell.strength,
        })),
    )
    .sort(
      (left, right) =>
        Math.abs(right.coefficient) - Math.abs(left.coefficient),
    );
}

/* ───────────────────────── small components ────────────── */

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (next: string) => void;
}) {
  return (
    <label className="relative flex items-center gap-1.5 text-sm">
      <span className="font-medium text-slate-600">{label}:</span>
      <select
        className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-2 pr-7 text-sm font-medium text-slate-800 outline-none focus:border-orange-400"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-slate-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </label>
  );
}

function FilterDateInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="flex items-center gap-1.5 text-sm">
      <span className="font-medium text-slate-600">{label}:</span>
      <input
        type="date"
        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium text-slate-800 outline-none focus:border-orange-400"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function MetricCard({
  label,
  value,
  delta,
  tone = "neutral",
  featured = false,
  className = "",
}: {
  label: string;
  value: string;
  delta?: number;
  tone?: DeltaTone;
  featured?: boolean;
  className?: string;
}) {
  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
        {label}
      </p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <strong
          className={`tracking-[-0.03em] text-slate-950 ${featured ? "text-3xl font-bold" : "text-2xl font-semibold"}`}
        >
          {value}
        </strong>
        {delta !== undefined && (
          <span className={`text-xs font-semibold ${toneClass(tone, delta)}`}>
            {deltaBadge(delta)}
          </span>
        )}
      </div>
      {delta !== undefined && (
        <p className="mt-1 text-[11px] text-slate-400">vs período anterior</p>
      )}
    </article>
  );
}

function SectionHeading({
  title,
  extra,
}: {
  title: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-xl font-bold tracking-[-0.02em] text-slate-900">
        {title}
      </h2>
      {extra}
    </div>
  );
}

function DetailMetric({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
        {label}
      </p>
      <div className="mt-3 space-y-1">
        <strong className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">
          {value}
        </strong>
        <p className="text-sm leading-6 text-slate-500">{helper}</p>
      </div>
    </article>
  );
}

/* ───────────────────────── main component ─────────────── */

export function MediaDashboard({
  campaignRecords,
}: {
  campaignRecords: CampaignRecord[];
}) {
  const defaultCustomDateRange = getDefaultCustomDateRange(campaignRecords);
  const [viewMode, setViewMode] = useState<ViewMode>("performance");
  const [filters, setFilters] = useState<DashboardFilters>({
    period: "Últimos 30 dias",
    channel: "Todos",
    campaign: "Todas",
    adSet: "Todos",
    objective: "Todos",
    funnelStage: "Todos",
    customStartDate: defaultCustomDateRange.startDate,
    customEndDate: defaultCustomDateRange.endDate,
  });
  const [campaignSearch, setCampaignSearch] = useState("");
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const state = buildDashboardState(filters, campaignRecords);
  const totalSpend = state.channelBreakdown.reduce(
    (sum, ch) => sum + ch.spend,
    0,
  );
  const topCorrelations = getCorrelationHighlights(state.correlationMatrix);
  const topCorrelation = topCorrelations[0];

  const filteredCampaigns = campaignSearch
    ? state.campaignRanking.filter((c) =>
        c.campaignName.toLowerCase().includes(campaignSearch.toLowerCase()),
      )
    : state.campaignRanking;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        {/* ── Hero ── */}
        <header>
          <h1 className="text-4xl font-black uppercase tracking-[-0.03em] text-slate-900 sm:text-5xl">
            Painel de Inteligência de Mídia
          </h1>
          <p className="mt-1 text-lg italic text-slate-500">W3 + Iguatemi</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#insights"
              className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
            >
              <span>●</span> Ir para insights
            </a>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4"
                />
              </svg>
              Exportar Dados
            </button>
          </div>
        </header>

        {/* ── Tabs ── */}
        <div className="flex gap-6 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setViewMode("performance")}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              viewMode === "performance"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Dashboard de mídia
          </button>
          <button
            type="button"
            onClick={() => setViewMode("adsets")}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              viewMode === "adsets"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Análise de ad sets
          </button>
        </div>

        {viewMode === "adsets" ? (
          <AdSetsView state={state} isClient={isClient} />
        ) : (
          <PerformanceView
            state={state}
            filters={filters}
            setFilters={setFilters}
            defaultCustomDateRange={defaultCustomDateRange}
            isClient={isClient}
            totalSpend={totalSpend}
            campaignSearch={campaignSearch}
            setCampaignSearch={setCampaignSearch}
            filteredCampaigns={filteredCampaigns}
            topCorrelation={topCorrelation}
          />
        )}
      </div>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════
   PERFORMANCE VIEW
   ═══════════════════════════════════════════════════════════ */

function PerformanceView({
  state,
  filters,
  setFilters,
  defaultCustomDateRange,
  isClient,
  totalSpend,
  campaignSearch,
  setCampaignSearch,
  filteredCampaigns,
  topCorrelation,
}: {
  state: DashboardState;
  filters: DashboardFilters;
  setFilters: React.Dispatch<React.SetStateAction<DashboardFilters>>;
  defaultCustomDateRange: { startDate: string; endDate: string };
  isClient: boolean;
  totalSpend: number;
  campaignSearch: string;
  setCampaignSearch: (v: string) => void;
  filteredCampaigns: DashboardState["campaignRanking"];
  topCorrelation:
    | {
        leftMetric: string;
        rightMetric: string;
        coefficient: number;
        strength: string;
      }
    | undefined;
}) {
  return (
    <>
      {/* ── Filters ── */}
      <section className="flex flex-wrap items-center gap-4">
        <div className="flex flex-wrap gap-1.5">
          {periodOptions
            .filter((p) => p !== "Últimos 365 dias")
            .map((period) => {
              const active = filters.period === period;
              return (
                <button
                  key={period}
                  type="button"
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      period,
                      customStartDate:
                        current.customStartDate ||
                        defaultCustomDateRange.startDate,
                      customEndDate:
                        current.customEndDate || defaultCustomDateRange.endDate,
                    }))
                  }
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"
                  }`}
                >
                  {getPeriodChipLabel(period)}
                </button>
              );
            })}
        </div>
        {filters.period === "Personalizado" && (
          <>
            <FilterDateInput
              label="De"
              value={filters.customStartDate}
              max={filters.customEndDate}
              onChange={(customStartDate) =>
                setFilters((c) => ({ ...c, customStartDate }))
              }
            />
            <FilterDateInput
              label="Até"
              value={filters.customEndDate}
              min={filters.customStartDate}
              max={defaultCustomDateRange.endDate}
              onChange={(customEndDate) =>
                setFilters((c) => ({ ...c, customEndDate }))
              }
            />
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <FilterSelect
            label="Canal"
            value={filters.channel}
            options={["Todos", ...state.availableChannels]}
            onChange={(channel) =>
              setFilters((c) => ({ ...c, channel, campaign: "Todas", adSet: "Todos" }))
            }
          />
          <FilterSelect
            label="Campanha"
            value={filters.campaign}
            options={state.availableCampaigns}
            onChange={(campaign) => setFilters((c) => ({ ...c, campaign, adSet: "Todos" }))}
          />
          <FilterSelect
            label="Ad Set"
            value={filters.adSet}
            options={state.availableAdSets}
            onChange={(adSet) => setFilters((c) => ({ ...c, adSet }))}
          />
          <FilterSelect
            label="Objetivo"
            value={filters.objective}
            options={["Todos", ...state.availableObjectives]}
            onChange={(objective) => setFilters((c) => ({ ...c, objective }))}
          />
        </div>
      </section>

      {/* ── Snapshot + KPIs ── */}
      <section className="grid gap-5 xl:grid-cols-[340px_1fr]">
        {/* Snapshot card */}
        <article className="row-span-2 rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-orange-400">
            Snapshot Global
          </p>
          <h3 className="mt-3 text-xl font-bold">Desempenho Consolidado</h3>
          <dl className="mt-6 grid gap-4">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.15em] text-slate-400">
                Investimento Total
              </dt>
              <dd className="mt-1 text-lg font-bold">
                {formatShortCurrency(state.kpis.spend.value)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.15em] text-slate-400">
                Canal Principal
              </dt>
              <dd className="mt-1 text-lg font-bold">
                {state.channelBreakdown[0]?.channel ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.15em] text-slate-400">
                CPM Médio
              </dt>
              <dd className="mt-1 text-lg font-bold">
                {currency.format(state.kpis.cpm.value)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.15em] text-slate-400">
                Pico de Cliques
              </dt>
              <dd className="mt-1 text-lg font-bold">
                {state.seasonality.highWeekday}
              </dd>
            </div>
          </dl>
        </article>

        {/* Featured KPI */}
        <article className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100">
            <svg
              className="h-6 w-6 text-slate-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
              Investimento Total
            </p>
            <div className="mt-1 flex items-end gap-3">
              <strong className="text-3xl font-bold tracking-[-0.03em] text-slate-950">
                {currency.format(state.kpis.spend.value)}
              </strong>
              {deltaBadge(state.kpis.spend.delta)}
            </div>
          </div>
        </article>

        {/* Small KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard
            label="Impressões"
            value={formatShortNumber(state.kpis.impressions.value)}
            delta={state.kpis.impressions.delta}
          />
          <MetricCard
            label="Cliques"
            value={formatShortNumber(state.kpis.clicks.value)}
            delta={state.kpis.clicks.delta}
          />
          <MetricCard
            label="CTR% Médio"
            value={formatPercentValue(state.kpis.ctr.value)}
            delta={state.kpis.ctr.delta}
            tone="good"
          />
        </div>
      </section>

      {/* ── Insights ── */}
      <section id="insights" className="space-y-5">
        <SectionHeading title="Insights Automáticos de IA" />
        <div className="grid gap-5 md:grid-cols-3">
          {state.insights.slice(0, 3).map((insight, index) => {
            const meta = getInsightMeta(insight, index);
            return (
              <article
                key={insight.id}
                className={`rounded-2xl border border-slate-200 border-t-4 bg-white p-6 shadow-sm ${meta.borderClass}`}
              >
                <span
                  className={`inline-block rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${meta.badgeClass}`}
                >
                  {meta.badge}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {insight.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {insight.summary}
                </p>
                <p className="mt-3 text-sm italic text-slate-500">
                  &ldquo;Evidência: {insight.evidence}&rdquo;
                </p>
                <p className="mt-4 text-sm font-semibold text-orange-600">
                  {meta.action} &rsaquo;
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── Mix de Canais + Sazonalidade ── */}
      <section className="grid gap-5 xl:grid-cols-2">
        {/* Channel mix */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <SectionHeading title="Mix de Canais (Investimento)" />
          <div className="mt-5 grid gap-4">
            {state.channelBreakdown.map((channel) => {
              const pct = totalSpend > 0 ? (channel.spend / totalSpend) * 100 : 0;
              return (
                <div key={channel.channel}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {channel.channel}
                    </span>
                    <span className="text-sm font-semibold text-slate-700">
                      {formatShortCurrency(channel.spend)}{" "}
                      <span className="text-slate-400">
                        ({percent.format(pct)}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-orange-500 transition-all"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div className="mt-1 flex gap-4 text-[11px] text-slate-500">
                    <span>CPM {currency.format(channel.roas)}</span>
                    <span>CTR {percent.format(channel.ctr)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* Seasonality */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <SectionHeading title="Sazonalidade Semanal" />
          <div className="mt-5 h-[200px]">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={state.seasonality.weekdayAverages}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#f1f5f9"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="conversions"
                    fill="#ea580c"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-slate-50" />
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-900 p-4 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400">
                Pico Mensal
              </p>
              <p className="mt-2 text-base font-bold">
                {state.seasonality.highMonth}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {state.seasonality.monthSummary}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900 p-4 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400">
                Eficiência de Horário
              </p>
              <p className="mt-2 text-base font-bold">
                {state.seasonality.highWeekday}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Dia com maior média de cliques
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* ── Campaign table ── */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionHeading title="Detalhamento de Campanhas" />
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Buscar campanha..."
              value={campaignSearch}
              onChange={(e) => setCampaignSearch(e.target.value)}
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-400"
            />
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                <th className="pb-3 pr-4">Campanha</th>
                <th className="pb-3 pr-4">Canal</th>
                <th className="pb-3 pr-4">Investimento</th>
                <th className="pb-3 pr-4">Impressões</th>
                <th className="pb-3 pr-4">Cliques</th>
                <th className="pb-3 pr-4">CTR</th>
                <th className="pb-3 pr-4">CPM</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCampaigns.map((campaign) => (
                <tr
                  key={campaign.campaignName}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="py-3.5 pr-4 font-medium text-slate-900">
                    {campaign.campaignName}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${getChannelBadgeClass(campaign.channel)}`}
                    >
                      {campaign.channel}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    {currency.format(campaign.spend)}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    {formatShortNumber(campaign.impressions)}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    {formatShortNumber(campaign.clicks)}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    {percent.format(campaign.ctr)}%
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    {currency.format(campaign.cpm)}
                  </td>
                  <td className="py-3.5">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Ativa
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Correlation & Advanced ── */}
      <section className="space-y-5">
        <SectionHeading title="Correlação & Análise Avançada" />
        <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          {/* Scatter */}
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-bold text-slate-900">
              Distribuição de CTR vs CPM por Criativo
            </p>
            <div className="mt-4 h-[320px]">
              {isClient ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#f1f5f9"
                    />
                    <XAxis
                      dataKey="ctr"
                      type="number"
                      name="CTR"
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                    />
                    <YAxis
                      dataKey="cvr"
                      type="number"
                      name="CPM"
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                    />
                    <Tooltip cursor={{ strokeDasharray: "4 4" }} />
                    <Legend />
                    <Scatter
                      name="Foto"
                      data={state.scatterSeries.filter(
                        (_, i) => i % 2 === 0,
                      )}
                      fill="#ea580c"
                    />
                    <Scatter
                      name="Vídeo"
                      data={state.scatterSeries.filter(
                        (_, i) => i % 2 !== 0,
                      )}
                      fill="#0f172a"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full rounded-xl bg-slate-50" />
              )}
            </div>
          </article>

          {/* Correlation insight */}
          <article className="flex flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
            <div>
              <h3 className="text-lg font-bold">Matriz de Correlação</h3>
              {topCorrelation ? (
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  A correlação entre o aumento de{" "}
                  <strong className="text-white">
                    {topCorrelation.leftMetric}
                  </strong>{" "}
                  e{" "}
                  <strong className="text-white">
                    {topCorrelation.rightMetric}
                  </strong>{" "}
                  é de{" "}
                  <strong className="text-white">
                    {decimal.format(topCorrelation.coefficient)}
                  </strong>
                  , indicando{" "}
                  {topCorrelation.strength === "forte"
                    ? "forte influência"
                    : topCorrelation.strength === "moderada"
                      ? "influência moderada"
                      : "influência fraca"}
                  .
                </p>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  Sem dados suficientes para calcular correlações.
                </p>
              )}
            </div>
            <div className="mt-6">
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400">
                  Dica Estratégica
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  Foque em criativos de vídeo para topo de funil nas terças e
                  quartas.
                </p>
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-xl bg-orange-600 py-3 text-sm font-bold uppercase tracking-[0.1em] text-white transition hover:bg-orange-700"
              >
                Gerar Relatório IA
              </button>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   AD SETS VIEW
   ═══════════════════════════════════════════════════════════ */

function AdSetsView({
  state,
  isClient,
}: {
  state: DashboardState;
  isClient: boolean;
}) {
  return (
    <>
      {/* KPIs */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DetailMetric
          label="Ad sets ativos"
          value={number.format(state.adSetAnalysis.activeCount)}
          helper="conjuntos com entrega no recorte atual"
        />
        <DetailMetric
          label="CTR médio"
          value={formatPercentValue(state.adSetAnalysis.averageCtr)}
          helper="taxa média de clique entre os conjuntos ativos"
        />
        <DetailMetric
          label="CPM médio"
          value={currency.format(state.adSetAnalysis.averageCpm)}
          helper="custo médio por mil impressões entre ad sets"
        />
        <DetailMetric
          label="Frequência média"
          value={decimal.format(state.adSetAnalysis.averageFrequency)}
          helper="pressão média de exposição entre os conjuntos"
        />
      </section>

      {/* Creative cards */}
      <section className="space-y-5">
        <SectionHeading title="Preview Criativo" />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {state.adSetAnalysis.ranking.slice(0, 6).map((adSet) => (
            <article
              key={`${adSet.campaignName}-${adSet.adSetName}`}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {adSet.creativePreviewUrl || adSet.creativeImageUrl ? (
                <a
                  href={adSet.creativePreviewUrl || adSet.creativeImageUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getCreativeCardImageUrl(
                      adSet.creativePreviewUrl,
                      adSet.creativeImageUrl,
                    )}
                    alt={`Preview do criativo ${adSet.adSetName}`}
                    className="h-48 w-full object-cover"
                    loading="lazy"
                  />
                </a>
              ) : (
                <div className="flex h-48 items-center justify-center bg-slate-900 text-sm font-medium uppercase tracking-[0.2em] text-slate-400">
                  Preview não informado
                </div>
              )}
              <div className="grid gap-4 p-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                    {adSet.campaignName}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {adSet.adSetName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {adSet.audienceType}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      Cliques
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {number.format(adSet.clicks)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      CPM
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {currency.format(adSet.cpm)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      CTR
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {percent.format(adSet.ctr)}%
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      Frequência
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {decimal.format(adSet.frequency)}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Charts */}
      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-slate-900">
            Spend e cliques por ad set
          </p>
          <div className="mt-4 h-[320px]">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={state.adSetAnalysis.ranking.slice(0, 8)}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="adSetName"
                    tick={{ fontSize: 11 }}
                    interval={0}
                    angle={-18}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="spend"
                    name="Spend"
                    fill="#0f172a"
                    radius={[6, 6, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="clicks"
                    name="Cliques"
                    stroke="#ea580c"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-slate-50" />
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-slate-900">
            Frequência x CTR
          </p>
          <div className="mt-4 h-[320px]">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="frequency"
                    type="number"
                    name="Frequência"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    dataKey="ctr"
                    type="number"
                    name="CTR"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip cursor={{ strokeDasharray: "4 4" }} />
                  <Scatter
                    data={state.adSetAnalysis.scatter}
                    fill="#ea580c"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-slate-50" />
            )}
          </div>
        </article>
      </section>

      {/* Table + Insights */}
      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-slate-900">
            Conjuntos priorizados
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  <th className="pb-3 pr-4">Ad set</th>
                  <th className="pb-3 pr-4">Spend</th>
                  <th className="pb-3 pr-4">Cliques</th>
                  <th className="pb-3 pr-4">CTR</th>
                  <th className="pb-3 pr-4">CPM</th>
                  <th className="pb-3">Freq.</th>
                </tr>
              </thead>
              <tbody>
                {state.adSetAnalysis.ranking.slice(0, 8).map((adSet) => (
                  <tr
                    key={`${adSet.campaignName}-${adSet.adSetName}`}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900">
                        {adSet.adSetName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {adSet.campaignName}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {currency.format(adSet.spend)}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {number.format(adSet.clicks)}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {percent.format(adSet.ctr)}%
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {currency.format(adSet.cpm)}
                    </td>
                    <td className="py-3 text-slate-900">
                      {decimal.format(adSet.frequency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold text-slate-900">
            Leitura executiva da estrutura
          </p>
          <div className="mt-4 grid gap-4">
            {state.adSetAnalysis.insights.map((insight) => (
              <div key={insight.title} className="rounded-xl bg-slate-50 p-4">
                <h4 className="text-sm font-bold text-slate-900">
                  {insight.title}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {insight.summary}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-800">
                  {insight.evidence}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
