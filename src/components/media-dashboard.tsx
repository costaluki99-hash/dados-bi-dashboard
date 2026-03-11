"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState, useSyncExternalStore } from "react";
import {
  buildDashboardState,
  formatCampaignLabel,
  getDefaultCustomDateRange,
  periodOptions,
  type CampaignRecord,
  type DashboardState,
  type DashboardFilters,
  type InsightItem,
} from "@/lib/dashboard-data";
import { TrendingUp, Eye, MousePointerClick, Target } from "lucide-react";

/* ───────────────────────── types ───────────────────────── */

type ViewMode = "performance" | "adsets";
type DeltaTone = "neutral" | "good" | "warn";
type ChartMetricKey = "impressions" | "reach" | "clicks" | "cpm";
type CampaignRankingMetricKey =
  | "impressions"
  | "clicks"
  | "spend"
  | "ctr"
  | "cpm"
  | "frequency";

const chartMetricOptions: {
  key: ChartMetricKey;
  label: string;
  color: string;
  kind: "bar" | "line";
  yAxisId: "left" | "clicks" | "cpm";
  valueType: "number" | "currency";
}[] = [
  {
    key: "impressions",
    label: "Impressões",
    color: "#2563EB",
    kind: "bar",
    yAxisId: "left",
    valueType: "number",
  },
  {
    key: "reach",
    label: "Alcance",
    color: "#F97316",
    kind: "bar",
    yAxisId: "left",
    valueType: "number",
  },
  {
    key: "clicks",
    label: "Cliques",
    color: "#059669",
    kind: "line",
    yAxisId: "clicks",
    valueType: "number",
  },
  {
    key: "cpm",
    label: "CPM",
    color: "#7C3AED",
    kind: "line",
    yAxisId: "cpm",
    valueType: "currency",
  },
];

const campaignRankingMetricOptions: {
  key: CampaignRankingMetricKey;
  label: string;
  valueType: "number" | "currency" | "percent" | "decimal";
}[] = [
  { key: "impressions", label: "Impressões", valueType: "number" },
  { key: "clicks", label: "Cliques", valueType: "number" },
  { key: "spend", label: "Investimento", valueType: "currency" },
  { key: "ctr", label: "CTR", valueType: "percent" },
  { key: "cpm", label: "CPM", valueType: "currency" },
  { key: "frequency", label: "Frequência", valueType: "decimal" },
];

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

function formatChartAxisValue(value: number) {
  if (value === 0) return "0";
  return formatShortNumber(value);
}

function formatChartCurrencyAxisValue(value: number) {
  if (value === 0) return "R$ 0";
  return formatShortCurrency(value);
}

function formatChartMetricValue(
  metric: Pick<(typeof chartMetricOptions)[number], "valueType">,
  value: number,
) {
  if (metric.valueType === "currency") {
    return currency.format(value);
  }

  return number.format(value);
}

function getCampaignRankingMetricValue(
  campaign: DashboardState["campaignRanking"][number],
  metric: CampaignRankingMetricKey,
) {
  return campaign[metric];
}

function formatCampaignRankingMetricValue(
  metric: (typeof campaignRankingMetricOptions)[number],
  value: number,
) {
  if (metric.valueType === "currency") {
    return currency.format(value);
  }

  if (metric.valueType === "percent") {
    return formatPercentValue(value);
  }

  if (metric.valueType === "decimal") {
    return decimal.format(value);
  }

  return number.format(value);
}

function getCampaignRankingPercentValue(
  metric: CampaignRankingMetricKey,
  campaign: DashboardState["campaignRanking"][number],
  campaigns: DashboardState["campaignRanking"],
) {
  const metricValue = getCampaignRankingMetricValue(campaign, metric);

  if (metric === "impressions" || metric === "clicks" || metric === "spend") {
    const totalMetricValue = campaigns.reduce(
      (sum, item) => sum + getCampaignRankingMetricValue(item, metric),
      0,
    );

    return totalMetricValue > 0 ? (metricValue / totalMetricValue) * 100 : 0;
  }

  const maxMetricValue = Math.max(
    campaigns[0] ? getCampaignRankingMetricValue(campaigns[0], metric) : 0,
    1,
  );

  return (metricValue / maxMetricValue) * 100;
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
  options: Array<string | { value: string; label: string }>;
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
          <option
            key={typeof opt === "string" ? opt : opt.value}
            value={typeof opt === "string" ? opt : opt.value}
          >
            {typeof opt === "string" ? opt : opt.label}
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
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: number;
  tone?: DeltaTone;
  icon?: any;
}) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md overflow-hidden">
      <div className="flex items-center gap-2 text-slate-500 mb-4">
        {Icon && <Icon className="h-4 w-4 shrink-0" />}
        <h3 className="text-sm font-medium truncate" title={label}>{label}</h3>
      </div>
      
      <div className="flex items-end gap-3 min-w-0">
        <strong 
          className="text-2xl font-bold tracking-tight text-slate-900 truncate" 
          title={value}
        >
          {value}
        </strong>
        {delta !== undefined && (
          <span className={`flex items-center text-sm font-semibold mb-1 shrink-0 ${toneClass(tone, delta)}`}>
            {delta > 0 ? (
              <svg className="mr-0.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            ) : (
              <svg className="mr-0.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            )}
            {percent.format(Math.abs(delta))}%
          </span>
        )}
      </div>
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
      <h2 className="text-xl font-bold tracking-[-0.01em] text-slate-900">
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
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
        {label}
      </p>
      <div className="mt-3 space-y-1">
        <strong className="text-2xl font-bold tracking-tight text-slate-900">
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
  const [chartCampaign, setChartCampaign] = useState("Todas");
  const activeChartCampaign = state.availableCampaigns.includes(chartCampaign)
    ? chartCampaign
    : "Todas";
  const chartState = buildDashboardState(
    {
      ...filters,
      campaign: activeChartCampaign,
      adSet: "Todos",
    },
    campaignRecords,
  );
  const totalSpend = state.channelBreakdown.reduce(
    (sum, ch) => sum + ch.spend,
    0,
  );
  const topCorrelations = getCorrelationHighlights(state.correlationMatrix);
  const topCorrelation = topCorrelations[0];

  const filteredCampaigns = campaignSearch
    ? state.campaignRanking.filter((c) =>
        formatCampaignLabel(c.campaignName)
          .toLowerCase()
          .includes(campaignSearch.toLowerCase()),
      )
    : state.campaignRanking;

  return (
    <main className="min-h-screen pb-10">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8">
        {/* ── Header ── */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6 pt-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Dashboard
          </h1>
          
          <div className="flex items-center whitespace-nowrap bg-white rounded-lg border border-slate-200 shadow-sm px-3 py-2 text-sm text-slate-600">
            <svg className="w-4 h-4 mr-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <span className="font-medium mr-1 border-r border-slate-200 pr-3">Período:</span>
            <select 
              className="pl-3 bg-transparent font-semibold text-slate-900 outline-none"
              value={filters.period}
              onChange={(e) => setFilters(f => ({...f, period: e.target.value}))}
            >
              {periodOptions.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </header>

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
            chartCampaign={activeChartCampaign}
            setChartCampaign={setChartCampaign}
            chartState={chartState}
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
  chartCampaign,
  setChartCampaign,
  chartState,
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
  chartCampaign: string;
  setChartCampaign: (value: string) => void;
  chartState: DashboardState;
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
  const [selectedChartMetrics, setSelectedChartMetrics] = useState<
    ChartMetricKey[]
  >(["impressions", "reach"]);
  const [campaignRankingMetric, setCampaignRankingMetric] =
    useState<CampaignRankingMetricKey>("impressions");

  const activeChartMetricOptions = chartMetricOptions.filter((option) =>
    selectedChartMetrics.includes(option.key),
  );
  const activeCampaignRankingMetric =
    campaignRankingMetricOptions.find(
      (option) => option.key === campaignRankingMetric,
    ) ?? campaignRankingMetricOptions[0];
  const campaignRankingSortedData = state.campaignRanking
    .slice()
    .sort(
      (left, right) =>
        getCampaignRankingMetricValue(right, campaignRankingMetric) -
        getCampaignRankingMetricValue(left, campaignRankingMetric),
    );
  const campaignRankingData = campaignRankingSortedData.slice(0, 6);
  const hasLeftAxisMetrics = activeChartMetricOptions.some(
    (option) => option.yAxisId === "left",
  );
  const hasClicksAxisMetric = activeChartMetricOptions.some(
    (option) => option.yAxisId === "clicks",
  );
  const hasCpmAxisMetric = activeChartMetricOptions.some(
    (option) => option.yAxisId === "cpm",
  );
  const hasRightAxisMetrics = activeChartMetricOptions.some(
    (option) => option.yAxisId !== "left",
  );
  const topCampaignByImpressions = state.campaignRanking
    .slice()
    .sort((left, right) => right.impressions - left.impressions)[0];
  const topCtrCampaign = state.campaignRanking
    .slice()
    .sort((left, right) => right.ctr - left.ctr)[0];
  const topCampaignShare = topCampaignByImpressions
    ? (topCampaignByImpressions.impressions / Math.max(state.kpis.impressions.value, 1)) *
      100
    : 0;

  function toggleChartMetric(metric: ChartMetricKey) {
    setSelectedChartMetrics((current) => {
      if (current.includes(metric)) {
        return current.length === 1
          ? current
          : current.filter((item) => item !== metric);
      }

      return chartMetricOptions
        .map((option) => option.key)
        .filter((key) => current.includes(key) || key === metric);
    });
  }

  return (
    <>
      {/* ── KPIs ── */}
      <section className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Impressões"
          value={formatShortNumber(state.kpis.impressions.value)}
          delta={2.5}
          tone="good"
          icon={Eye}
        />
        <MetricCard
          label="Investimento"
          value={formatShortCurrency(state.kpis.spend.value)}
          delta={0.5}
          tone="good"
          icon={TrendingUp}
        />
        <MetricCard
          label="Cliques"
          value={formatShortNumber(state.kpis.clicks.value)}
          delta={-0.2}
          tone="warn"
          icon={MousePointerClick}
        />
        <MetricCard
          label="CTR"
          value={formatPercentValue(state.kpis.ctr.value)}
          delta={0.12}
          tone="warn"
          icon={Target}
        />
        <MetricCard
          label="CPM"
          value={currency.format(state.kpis.cpm.value)}
          delta={state.kpis.cpm.delta}
          tone="warn"
        />
      </section>

      {/* ── Main Chart: Sales ── */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mt-2">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Performance Diária
            </h2>
            <p className="text-sm text-slate-500">
              Filtre por campanha e escolha quais métricas quer comparar no
              gráfico.
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 lg:flex-row lg:items-end lg:justify-between">
            <FilterSelect
              label="Campanha"
              value={chartCampaign}
              options={state.availableCampaigns.map((campaign) => ({
                value: campaign,
                label:
                  campaign === "Todas"
                    ? "Todas as campanhas"
                    : formatCampaignLabel(campaign),
              }))}
              onChange={setChartCampaign}
            />
            <div className="flex flex-wrap gap-2">
              {chartMetricOptions.map((metric) => {
                const selected = selectedChartMetrics.includes(metric.key);

                return (
                  <button
                    key={metric.key}
                    type="button"
                    onClick={() => toggleChartMetric(metric.key)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition ${
                      selected
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: metric.color }}
                    />
                    {metric.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 h-[360px] w-full">
          {isClient && chartState.timeSeries.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartState.timeSeries}
                margin={{ top: 20, right: hasRightAxisMetrics ? 10 : 0, left: -20, bottom: 0 }}
                barGap={8}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis 
                  dataKey="label" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748B', fontSize: 12 }} 
                  dy={10} 
                />
                {hasLeftAxisMetrics ? (
                  <YAxis
                    yAxisId="left"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={formatChartAxisValue}
                    dx={-10}
                  />
                ) : null}
                {hasClicksAxisMetric ? (
                  <YAxis
                    yAxisId="clicks"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={formatChartAxisValue}
                    hide={hasCpmAxisMetric}
                  />
                ) : null}
                {hasCpmAxisMetric ? (
                  <YAxis
                    yAxisId="cpm"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={formatChartCurrencyAxisValue}
                    hide={hasClicksAxisMetric}
                  />
                ) : null}
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const tooltipItems = activeChartMetricOptions
                        .map((metric) => {
                          const entry = payload.find(
                            (item) => item.dataKey === metric.key,
                          );

                          if (!entry) return null;

                          return {
                            key: metric.key,
                            label: metric.label,
                            value: entry.value as number,
                            color: metric.color,
                            valueType: metric.valueType,
                          };
                        })
                        .filter(
                          (
                            item,
                          ): item is {
                            key: ChartMetricKey;
                            label: string;
                            value: number;
                            color: string;
                            valueType: "number" | "currency";
                          } => item !== null,
                        );

                      return (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            {label}
                          </div>
                          <div className="mt-3 space-y-2">
                            {tooltipItems.map((item) => (
                              <div
                                key={item.label}
                                className="flex items-center justify-between gap-6 text-sm"
                              >
                                <span className="flex items-center gap-2 font-medium text-slate-600">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                  />
                                  {item.label}
                                </span>
                                <span className="font-bold text-slate-900">
                                  {formatChartMetricValue(item, item.value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                {activeChartMetricOptions.map((metric) =>
                  metric.kind === "bar" ? (
                    <Bar
                      key={metric.key}
                      yAxisId={metric.yAxisId}
                      dataKey={metric.key}
                      fill={metric.color}
                      radius={[4, 4, 4, 4]}
                      barSize={12}
                    />
                  ) : (
                    <Line
                      key={metric.key}
                      yAxisId={metric.yAxisId}
                      type="monotone"
                      dataKey={metric.key}
                      stroke={metric.color}
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  ),
                )}
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg bg-slate-50 text-sm font-medium text-slate-500">
              Nenhum dado encontrado para a campanha e período selecionados.
            </div>
          )}
        </div>
      </section>

      {/* ── Bottom Section: Campaign Ranking + Executive Insight ── */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        {/* Campaign Impressions */}
        <article className="self-start rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <SectionHeading
            title={`${activeCampaignRankingMetric.label} por campanha`}
            extra={
              <FilterSelect
                label="Métrica"
                value={campaignRankingMetric}
                options={campaignRankingMetricOptions.map((metric) => ({
                  value: metric.key,
                  label: metric.label,
                }))}
                onChange={(next) =>
                  setCampaignRankingMetric(next as CampaignRankingMetricKey)
                }
              />
            }
          />
          <div className="mt-6 flex flex-col gap-5">
            {campaignRankingData.map((campaign, index) => {
                const metricValue = getCampaignRankingMetricValue(
                  campaign,
                  campaignRankingMetric,
                );
                const percentVal = getCampaignRankingPercentValue(
                  campaignRankingMetric,
                  campaign,
                  campaignRankingSortedData,
                );
                const colors = [
                  "bg-orange-500",
                  "bg-orange-400",
                  "bg-orange-300",
                  "bg-blue-600",
                  "bg-emerald-500",
                  "bg-purple-500",
                ];
                const color = colors[index % colors.length];

                return (
                  <div key={campaign.campaignName} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm gap-4">
                      <div className="flex items-center gap-2 font-medium text-slate-700 min-w-0 flex-1">
                        <span className={`block h-3 w-3 shrink-0 rounded-sm ${color}`}></span>
                        <span
                          className="truncate"
                          title={formatCampaignLabel(campaign.campaignName)}
                        >
                          {formatCampaignLabel(campaign.campaignName)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-slate-500">
                          {formatCampaignRankingMetricValue(
                            activeCampaignRankingMetric,
                            metricValue,
                          )}
                        </span>
                        <span className="font-bold text-slate-900 w-12 text-right">
                          {new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(percentVal)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${color}`}
                        style={{ width: `${percentVal}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </article>

        {/* General Insight */}
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-300">
                Insight Geral
              </p>
              <h3 className="mt-2 text-xl font-bold text-white">
                {topCampaignByImpressions
                  ? `${formatCampaignLabel(topCampaignByImpressions.campaignName)} lidera o volume do período`
                  : "Sem dados suficientes para leitura executiva"}
              </h3>
            </div>
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              Recomendações
            </span>
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-300">
            {topCampaignByImpressions
              ? `${formatCampaignLabel(topCampaignByImpressions.campaignName)} concentra ${percent.format(topCampaignShare)}% das impressões do recorte atual. ${topCtrCampaign ? `${formatCampaignLabel(topCtrCampaign.campaignName)} lidera em CTR com ${percent.format(topCtrCampaign.ctr)}%. ` : ""}O CPM consolidado da conta está em ${currency.format(state.kpis.cpm.value)}, então a melhor oportunidade agora é redistribuir verba para as campanhas com maior resposta sem aumentar a pressão de entrega.`
              : "Aplique filtros adicionais para gerar uma leitura consolidada da conta e priorizar as próximas ações."}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Campanha líder
              </p>
              <p className="mt-2 text-sm font-bold text-white">
                {topCampaignByImpressions
                  ? formatCampaignLabel(topCampaignByImpressions.campaignName)
                  : "Sem dados"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Participação em impressões
              </p>
              <p className="mt-2 text-sm font-bold text-white">
                {percent.format(topCampaignShare)}%
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                CPM atual
              </p>
              <p className="mt-2 text-sm font-bold text-white">
                {currency.format(state.kpis.cpm.value)}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <h4 className="text-sm font-semibold text-white">
              Recomendações acionáveis
            </h4>
            <div className="mt-3 space-y-3">
              {state.insights.slice(0, 3).map((insight) => (
                <div
                  key={insight.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-sm font-semibold text-white">
                    {insight.title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    {insight.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>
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
                    {formatCampaignLabel(adSet.campaignName)}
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

      {/* ── Bottom Section: Sales by category & Countries ── */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Sales by product category (Donut Chart representation) */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <SectionHeading title="Sales by product category" />
          <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-8 h-full">
            {/* Legend grid */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 w-full md:w-auto">
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-purple-500"></span>
                  Living room
                </div>
                <span className="font-bold text-slate-900">25%</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-blue-500"></span>
                  Kids
                </div>
                <span className="font-bold text-slate-900">17%</span>
              </div>
              
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-purple-400"></span>
                  Office
                </div>
                <span className="font-bold text-slate-900">13%</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-teal-400"></span>
                  Bedroom
                </div>
                <span className="font-bold text-slate-900">12%</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-pink-400"></span>
                  Kitchen
                </div>
                <span className="font-bold text-slate-900">9%</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-pink-300"></span>
                  Bathroom
                </div>
                <span className="font-bold text-slate-900">8%</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-rose-400"></span>
                  Dining room
                </div>
                <span className="font-bold text-slate-900">6%</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-amber-400"></span>
                  Decor
                </div>
                <span className="font-bold text-slate-900">5%</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-emerald-400"></span>
                  Lighting
                </div>
                <span className="font-bold text-slate-900">3%</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-3 w-3 rounded-sm bg-green-400"></span>
                  Outdoor
                </div>
                <span className="font-bold text-slate-900">2%</span>
              </div>
            </div>

            {/* Custom CSS Donut (simulando a prop da imagem) */}
            <div className="relative h-56 w-56 shrink-0 aspect-square rounded-full flex items-center justify-center p-3 mt-4 md:mt-0" style={{ background: 'conic-gradient(#a855f7 0% 25%, #3b82f6 25% 42%, #c084fc 42% 55%, #2dd4bf 55% 67%, #f472b6 67% 76%, #f9a8d4 76% 84%, #fb7185 84% 90%, #fbbf24 90% 95%, #34d399 95% 98%, #4ade80 98% 100%)' }}>
               <div className="h-full w-full rounded-full bg-white shadow-inner"></div>
            </div>
          </div>
        </article>

        {/* Sales by countries */}
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-hidden flex flex-col">
          <SectionHeading title="Sales by countries" />
          <div className="mt-6 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-emerald-600"></span> Poland
                </div>
                <span className="font-bold text-slate-900">19%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-emerald-600"></span> Austria
                </div>
                <span className="font-bold text-slate-900">15%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-emerald-600"></span> Spain
                </div>
                <span className="font-bold text-slate-900">13%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-emerald-600"></span> Romania
                </div>
                <span className="font-bold text-slate-900">12%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-slate-300"></span> France
                </div>
                <span className="font-bold text-slate-900">11%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-slate-300"></span> Italy
                </div>
                <span className="font-bold text-slate-900">10%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-slate-300"></span> Germany
                </div>
                <span className="font-bold text-slate-900">10%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="block h-2 w-2 rounded-full bg-slate-300"></span> Ukraine
                </div>
                <span className="font-bold text-slate-900">9%</span>
              </div>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}
