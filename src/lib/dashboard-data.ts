type Channel = string;
type Objective = string;
type FunnelStage = string;
type Severity = "Alta" | "Média" | "Baixa";
export type CampaignType = "Always On" | "POA FW AON";

export const campaignTypeOptions: CampaignType[] = [
  "Always On",
  "POA FW AON",
];

export const campaignCategoryOptions = [
  "Causas",
  "Entretenimento",
  "Infantil",
  "Gastronomia",
  "Moda",
  "Saúde",
  "Interesses",
  "Profissionais",
] as const;

const campaignCategoryDefinitions = campaignCategoryOptions.map((label) => ({
  label,
  normalized: label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ""),
}));

function normalizeCampaignToken(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function getCampaignMeta(campaignName: string) {
  const normalized = normalizeCampaignToken(campaignName);

  let type: CampaignType | null = null;
  if (normalized.includes("poafw")) {
    type = "POA FW AON";
  } else if (normalized.includes("alwayson")) {
    type = "Always On";
  }

  const category =
    campaignCategoryDefinitions.find((item) =>
      normalized.includes(item.normalized),
    )?.label ?? campaignName;

  return {
    type,
    category,
    label: type ? `${type} > ${category}` : category,
  };
}

export function formatCampaignLabel(campaignName: string) {
  return getCampaignMeta(campaignName).label;
}

export type CampaignRecord = {
  date: string;
  channel: Channel;
  campaignName: string;
  adSetName: string;
  adName: string;
  creativePreviewUrl: string;
  creativeImageUrl: string;
  objective: Objective;
  audienceType: string;
  funnelStage: FunnelStage;
  spend: number;
  reach: number;
  frequency: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  cpa: number;
  revenue: number;
  roas: number;
};

export type InsightItem = {
  id: string;
  title: string;
  severity: Severity;
  type: string;
  summary: string;
  evidence: string;
  recommendation: string;
  affectedScope: string;
};

export type DashboardFilters = {
  period: string;
  channel: string;
  campaign: string;
  adSet: string;
  objective: string;
  funnelStage: string;
  customStartDate: string;
  customEndDate: string;
};

type KpiValue = {
  value: number;
  delta?: number;
};

type ChannelBreakdown = {
  channel: string;
  spend: number;
  ctr: number;
  roas: number;
  color: string;
};

type CorrelationCell = {
  metric: string;
  coefficient: number;
  strength: string;
};

type CorrelationRow = {
  metric: string;
  values: CorrelationCell[];
};

type SeasonalitySnapshot = {
  weekdayAverages: { label: string; conversions: number }[];
  monthAverages: { label: string; conversions: number }[];
  highWeekday: string;
  highMonth: string;
  weekdaySummary: string;
  monthSummary: string;
};

type CampaignRollup = {
  campaignName: string;
  channel: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpm: number;
  frequency: number;
};

type AdSetRollup = {
  adSetName: string;
  campaignName: string;
  audienceType: string;
  creativePreviewUrl: string;
  creativeImageUrl: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpm: number;
  frequency: number;
  conversions: number;
  cpa: number;
  roas: number;
};

type AdSetAnalysisState = {
  activeCount: number;
  averageRoas: number;
  averageCpa: number;
  averageCtr: number;
  averageCpm: number;
  averageFrequency: number;
  bestAdSet: string;
  ranking: AdSetRollup[];
  scatter: {
    adSetName: string;
    spend: number;
    roas: number;
    conversions: number;
    cpa: number;
    ctr: number;
    frequency: number;
  }[];
  insights: {
    title: string;
    summary: string;
    evidence: string;
  }[];
};

export type DashboardState = {
  filteredCount: number;
  availableCampaigns: string[];
  availableAdSets: string[];
  availableChannels: string[];
  availableObjectives: string[];
  availableFunnelStages: string[];
  kpis: Record<
    | "spend"
    | "impressions"
    | "reach"
    | "frequency"
    | "clicks"
    | "conversions"
    | "ctr"
    | "cpc"
    | "cpm"
    | "cpa"
    | "revenue"
    | "roas",
    KpiValue
  >;
  timeSeries: {
    label: string;
    impressions: number;
    reach: number;
    clicks: number;
    cpm: number;
  }[];
  trendSeries: {
    label: string;
    conversions: number;
    movingAverage: number;
  }[];
  channelBreakdown: ChannelBreakdown[];
  campaignRanking: CampaignRollup[];
  insights: InsightItem[];
  correlationMatrix: CorrelationRow[];
  scatterSeries: {
    label: string;
    spend: number;
    conversions: number;
    ctr: number;
    cvr: number;
    frequency: number;
  }[];
  seasonality: SeasonalitySnapshot;
  adSetAnalysis: AdSetAnalysisState;
};

const weekdayLabels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const monthLabels = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

const channelColors: Record<string, string> = {
  Meta: "#0f172a",
  Search: "#f59e0b",
  "Paid Social": "#2563eb",
  Display: "#14b8a6",
  Video: "#7c3aed",
};

const fallbackChannelPalette = [
  "#0f172a",
  "#f59e0b",
  "#2563eb",
  "#14b8a6",
  "#7c3aed",
  "#f97316",
  "#ef4444",
];

export const periodOptions = [
  "Últimos 30 dias",
  "Últimos 90 dias",
  "Últimos 180 dias",
  "Últimos 365 dias",
  "Personalizado",
];

function round(value: number, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function formatLabel(date: Date) {
  return `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}`;
}

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function formatDateInputValue(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function diffInDays(startDate: Date, endDate: Date) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.max(
    1,
    Math.floor((endDate.getTime() - startDate.getTime()) / millisecondsPerDay) + 1,
  );
}

function getPeriodLength(period: string) {
  if (period === "Personalizado") {
    return 0;
  }

  if (period === "Últimos 30 dias") {
    return 30;
  }

  if (period === "Últimos 180 dias") {
    return 180;
  }

  if (period === "Últimos 365 dias") {
    return 365;
  }

  return 90;
}

function sum(values: number[]) {
  return values.reduce((accumulator, value) => accumulator + value, 0);
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return sum(values) / values.length;
}

function uniqueValues(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((left, right) =>
    left.localeCompare(right),
  );
}

function getChannelColor(channel: string, index: number) {
  return channelColors[channel] || fallbackChannelPalette[index % fallbackChannelPalette.length];
}

function groupByDate(records: CampaignRecord[]) {
  const grouped = new Map<string, CampaignRecord[]>();

  for (const record of records) {
    const bucket = grouped.get(record.date);
    if (bucket) {
      bucket.push(record);
    } else {
      grouped.set(record.date, [record]);
    }
  }

  return [...grouped.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, entries]) => ({ date, entries }));
}

function aggregate(records: CampaignRecord[]) {
  const spend = sum(records.map((record) => record.spend));
  const reach = sum(records.map((record) => record.reach));
  const impressions = sum(records.map((record) => record.impressions));
  const clicks = sum(records.map((record) => record.clicks));
  const conversions = sum(records.map((record) => record.conversions));
  const revenue = 0;
  const frequency =
    reach > 0 ? impressions / reach : average(records.map((record) => record.frequency));

  return {
    spend,
    reach,
    impressions,
    clicks,
    conversions,
    revenue,
    frequency,
    ctr: impressions === 0 ? 0 : (clicks / impressions) * 100,
    cpc: clicks === 0 ? 0 : spend / clicks,
    cpm: impressions === 0 ? 0 : (spend / impressions) * 1000,
    cpa: conversions === 0 ? 0 : spend / conversions,
    roas: 0,
  };
}

function delta(current: number, previous: number) {
  if (previous === 0) {
    return undefined;
  }

  return ((current - previous) / previous) * 100;
}

function correlationStrength(coefficient: number) {
  const absoluteValue = Math.abs(coefficient);

  if (absoluteValue >= 0.7) {
    return "forte";
  }

  if (absoluteValue >= 0.4) {
    return "moderada";
  }

  return "fraca";
}

function pearson(valuesA: number[], valuesB: number[]) {
  if (valuesA.length !== valuesB.length || valuesA.length < 4) {
    return 0;
  }

  const meanA = average(valuesA);
  const meanB = average(valuesB);

  let numerator = 0;
  let denominatorLeft = 0;
  let denominatorRight = 0;

  for (let index = 0; index < valuesA.length; index += 1) {
    const left = valuesA[index] - meanA;
    const right = valuesB[index] - meanB;
    numerator += left * right;
    denominatorLeft += left ** 2;
    denominatorRight += right ** 2;
  }

  const denominator = Math.sqrt(denominatorLeft * denominatorRight);
  if (denominator === 0) {
    return 0;
  }

  return numerator / denominator;
}

function movingAverage(values: number[], windowSize: number) {
  return values.map((_, index) => {
    const slice = values.slice(Math.max(0, index - windowSize + 1), index + 1);
    return round(average(slice));
  });
}

function getFilteredRecords(
  filters: DashboardFilters,
  campaignRecords: CampaignRecord[],
) {
  if (campaignRecords.length === 0) {
    return { filtered: [], previous: [] };
  }

  const maxDate = parseDate(campaignRecords[campaignRecords.length - 1].date);
  const minDate = parseDate(campaignRecords[0].date);
  const defaultPeriodLength = getPeriodLength(filters.period);
  const requestedStartDate =
    filters.period === "Personalizado" && filters.customStartDate
      ? parseDate(filters.customStartDate)
      : addDays(maxDate, -(defaultPeriodLength - 1));
  const requestedEndDate =
    filters.period === "Personalizado" && filters.customEndDate
      ? parseDate(filters.customEndDate)
      : maxDate;
  const startDate =
    requestedStartDate <= requestedEndDate ? requestedStartDate : requestedEndDate;
  const endDate =
    requestedStartDate <= requestedEndDate ? requestedEndDate : requestedStartDate;
  const boundedStartDate = startDate < minDate ? minDate : startDate;
  const boundedEndDate = endDate > maxDate ? maxDate : endDate;
  const periodLength = diffInDays(boundedStartDate, boundedEndDate);

  const filtered = campaignRecords.filter((record) => {
    const recordDate = parseDate(record.date);
    return (
      recordDate >= boundedStartDate &&
      recordDate <= boundedEndDate &&
      (filters.channel === "Todos" || record.channel === filters.channel) &&
      (filters.campaign === "Todas" || record.campaignName === filters.campaign) &&
      (filters.adSet === "Todos" || record.adSetName === filters.adSet) &&
      (filters.objective === "Todos" || record.objective === filters.objective) &&
      (filters.funnelStage === "Todos" || record.funnelStage === filters.funnelStage)
    );
  });

  const previousEnd = addDays(boundedStartDate, -1);
  const previousStart = addDays(previousEnd, -(periodLength - 1));

  const previous = campaignRecords.filter((record) => {
    const recordDate = parseDate(record.date);
    return (
      recordDate >= previousStart &&
      recordDate <= previousEnd &&
      (filters.channel === "Todos" || record.channel === filters.channel) &&
      (filters.campaign === "Todas" || record.campaignName === filters.campaign) &&
      (filters.adSet === "Todos" || record.adSetName === filters.adSet) &&
      (filters.objective === "Todos" || record.objective === filters.objective) &&
      (filters.funnelStage === "Todos" || record.funnelStage === filters.funnelStage)
    );
  });

  return { filtered, previous };
}

function buildKpis(currentRecords: CampaignRecord[], previousRecords: CampaignRecord[]) {
  const current = aggregate(currentRecords);
  const previous = aggregate(previousRecords);

  return {
    spend: { value: current.spend, delta: delta(current.spend, previous.spend) },
    impressions: {
      value: current.impressions,
      delta: delta(current.impressions, previous.impressions),
    },
    reach: { value: current.reach, delta: delta(current.reach, previous.reach) },
    frequency: {
      value: current.frequency,
      delta: delta(current.frequency, previous.frequency),
    },
    clicks: { value: current.clicks, delta: delta(current.clicks, previous.clicks) },
    conversions: {
      value: current.conversions,
      delta: delta(current.conversions, previous.conversions),
    },
    ctr: { value: current.ctr, delta: delta(current.ctr, previous.ctr) },
    cpc: { value: current.cpc, delta: delta(current.cpc, previous.cpc) },
    cpm: { value: current.cpm, delta: delta(current.cpm, previous.cpm) },
    cpa: { value: current.cpa, delta: delta(current.cpa, previous.cpa) },
    revenue: { value: 0, delta: undefined },
    roas: { value: 0, delta: undefined },
  };
}

function buildTimeSeries(records: CampaignRecord[]) {
  return groupByDate(records).map(({ date, entries }) => {
    const totals = aggregate(entries);
    return {
      label: formatLabel(parseDate(date)),
      impressions: round(totals.impressions),
      reach: round(totals.reach),
      clicks: round(totals.clicks),
      cpm: round(totals.cpm),
    };
  });
}

function buildTrendSeries(records: CampaignRecord[]) {
  const grouped = groupByDate(records).map(({ date, entries }) => ({
    label: formatLabel(parseDate(date)),
    conversions: round(sum(entries.map((entry) => entry.clicks))),
  }));

  const averages = movingAverage(
    grouped.map((item) => item.conversions),
    7,
  );

  return grouped.map((item, index) => ({
    ...item,
    movingAverage: averages[index],
  }));
}

function buildChannelBreakdown(records: CampaignRecord[]) {
  return uniqueValues(records.map((record) => record.channel))
    .map((channel, index) => {
      const entries = records.filter((record) => record.channel === channel);
      const totals = aggregate(entries);
      return {
        channel,
        spend: round(totals.spend),
        ctr: round(totals.ctr),
        roas: round(totals.cpm),
        color: getChannelColor(channel, index),
      };
    })
    .filter((item) => item.spend > 0)
    .sort((left, right) => right.spend - left.spend);
}

function buildCampaignRanking(records: CampaignRecord[]) {
  return uniqueValues(records.map((record) => record.campaignName))
    .map((campaignName) => {
      const entries = records.filter((record) => record.campaignName === campaignName);
      const totals = aggregate(entries);
      return {
        campaignName,
        channel: entries[0]?.channel || "Sem canal",
        spend: round(totals.spend),
        impressions: round(totals.impressions),
        clicks: round(totals.clicks),
        ctr: round(totals.ctr),
        cpm: round(totals.cpm),
        frequency: round(totals.frequency),
      };
    })
    .filter((campaign) => campaign.spend > 0)
    .sort((left, right) => right.clicks - left.clicks || right.ctr - left.ctr);
}

function buildAdSetAnalysis(records: CampaignRecord[]): AdSetAnalysisState {
  const ranking = uniqueValues(records.map((record) => `${record.campaignName}|||${record.adSetName}`))
    .map((compoundKey) => {
      const [campaignName, adSetName] = compoundKey.split("|||");
      const entries = records.filter(
        (record) =>
          record.campaignName === campaignName && record.adSetName === adSetName,
      );
      const totals = aggregate(entries);

      return {
        adSetName,
        campaignName,
        audienceType: entries[0]?.audienceType || "Geral",
        creativePreviewUrl: entries.find((entry) => entry.creativePreviewUrl)?.creativePreviewUrl || "",
        creativeImageUrl: entries.find((entry) => entry.creativeImageUrl)?.creativeImageUrl || "",
        spend: round(totals.spend),
        impressions: round(totals.impressions),
        clicks: round(totals.clicks),
        ctr: round(totals.ctr),
        cpm: round(totals.cpm),
        frequency: round(totals.frequency),
        conversions: round(totals.conversions),
        cpa: round(totals.cpa),
        roas: 0,
      };
    })
    .filter((adSet) => adSet.spend > 0)
    .sort((left, right) => right.clicks - left.clicks || right.ctr - left.ctr);

  const averageCtr = round(average(ranking.map((item) => item.ctr)));
  const averageCpm = round(average(ranking.map((item) => item.cpm)));
  const averageFrequency = round(average(ranking.map((item) => item.frequency)));
  const averageCpa = round(average(ranking.map((item) => item.cpa)));
  const bestAdSet = ranking[0];
  const highFrequencyAdSet = [...ranking].sort(
    (left, right) => right.frequency - left.frequency,
  )[0];
  const highestCtrAdSet = [...ranking].sort((left, right) => right.ctr - left.ctr)[0];

  return {
    activeCount: ranking.length,
    averageRoas: 0,
    averageCpa,
    averageCtr,
    averageCpm,
    averageFrequency,
    bestAdSet: bestAdSet?.adSetName || "Sem dados",
    ranking: ranking.slice(0, 10),
    scatter: ranking.slice(0, 16).map((item) => ({
      adSetName: item.adSetName,
      spend: item.spend,
      roas: item.ctr,
      conversions: item.clicks,
      cpa: item.cpm,
      ctr: item.ctr,
      frequency: item.frequency,
    })),
    insights: [
      {
        title: `${bestAdSet?.adSetName || "Melhor conjunto"} lidera entrega`,
        summary:
          "Esse conjunto concentra maior volume de clique com eficiência acima da média do recorte atual.",
        evidence: bestAdSet
          ? `${round(bestAdSet.clicks)} cliques, CTR ${bestAdSet.ctr}% e CPM ${bestAdSet.cpm}.`
          : "Sem dados suficientes no recorte.",
      },
      {
        title: `${highFrequencyAdSet?.adSetName || "Conjunto com maior pressão"} pede atenção`,
        summary:
          "A frequência mais alta do conjunto pode indicar pressão crescente de entrega e pedir renovação criativa.",
        evidence: highFrequencyAdSet
          ? `Frequência ${highFrequencyAdSet.frequency} com ${round(highFrequencyAdSet.impressions)} impressões.`
          : "Sem volume suficiente para leitura de frequência.",
      },
      {
        title: `${highestCtrAdSet?.adSetName || "Conjunto com melhor CTR"} chama atenção`,
        summary:
          "Esse criativo ou segmentação está gerando a melhor resposta de clique entre os ad sets ativos.",
        evidence: highestCtrAdSet
          ? `CTR ${highestCtrAdSet.ctr}% com ${round(highestCtrAdSet.clicks)} cliques.`
          : "Sem dados suficientes para leitura de CTR.",
      },
    ],
  };
}

function buildScatterSeries(records: CampaignRecord[]) {
  return groupByDate(records).map(({ date, entries }) => {
    const totals = aggregate(entries);
    return {
      label: date,
      spend: round(totals.spend),
      conversions: round(totals.clicks),
      ctr: round(totals.ctr),
      cvr: round(totals.cpm),
      frequency: round(totals.frequency),
    };
  });
}

function buildCorrelationMatrix(records: CampaignRecord[]) {
  const metrics = [
    { key: "spend", label: "Investimento" },
    { key: "impressions", label: "Impressões" },
    { key: "frequency", label: "Frequência" },
    { key: "cpm", label: "CPM" },
    { key: "clicks", label: "Cliques" },
    { key: "ctr", label: "CTR" },
    { key: "conversions", label: "ThruPlay" },
  ] as const;

  const byDate = groupByDate(records).map(({ entries }) => {
    const totals = aggregate(entries);
    return {
      spend: totals.spend,
      impressions: totals.impressions,
      frequency: totals.frequency,
      cpm: totals.cpm,
      clicks: totals.clicks,
      ctr: totals.ctr,
      conversions: totals.conversions,
    };
  });

  if (byDate.length === 0) {
    return [];
  }

  return metrics.map((metric) => ({
    metric: metric.label,
    values: metrics.map((otherMetric) => {
      const coefficient = pearson(
        byDate.map((item) => item[metric.key]),
        byDate.map((item) => item[otherMetric.key]),
      );

      return {
        metric: otherMetric.label,
        coefficient: round(coefficient),
        strength: correlationStrength(coefficient),
      };
    }),
  }));
}

function buildSeasonality(records: CampaignRecord[]): SeasonalitySnapshot {
  const byWeekday = weekdayLabels.map((label, index) => {
    const entries = records.filter(
      (record) => parseDate(record.date).getDay() === index,
    );
    return {
      label,
      conversions: round(average(entries.map((entry) => entry.clicks))),
    };
  });

  const byMonth = monthLabels.map((label, index) => {
    const entries = records.filter(
      (record) => parseDate(record.date).getMonth() === index,
    );
    return {
      label,
      conversions: round(average(entries.map((entry) => entry.clicks))),
    };
  });

  const topWeekday = [...byWeekday].sort((left, right) => right.conversions - left.conversions)[0] || {
    label: "Sem dados",
    conversions: 0,
  };
  const topMonth = [...byMonth].sort((left, right) => right.conversions - left.conversions)[0] || {
    label: "Sem dados",
    conversions: 0,
  };
  const lowWeekday = [...byWeekday].sort((left, right) => left.conversions - right.conversions)[0] || {
    label: "Sem dados",
    conversions: 0,
  };
  const lowMonth = [...byMonth].sort((left, right) => left.conversions - right.conversions)[0] || {
    label: "Sem dados",
    conversions: 0,
  };

  return {
    weekdayAverages: byWeekday,
    monthAverages: byMonth,
    highWeekday: topWeekday.label,
    highMonth: topMonth.label,
    weekdaySummary: `${topWeekday.label} supera ${lowWeekday.label} em ${round(
      ((topWeekday.conversions - lowWeekday.conversions) /
        Math.max(lowWeekday.conversions, 0.01)) *
        100,
    )}% na média de cliques.`,
    monthSummary: `${topMonth.label} concentra o pico da amostra, enquanto ${lowMonth.label} marca o vale do recorte atual.`,
  };
}

function buildInsights(
  currentRecords: CampaignRecord[],
  previousRecords: CampaignRecord[],
  channelBreakdown: ChannelBreakdown[],
  seasonality: SeasonalitySnapshot,
) {
  const current = aggregate(currentRecords);
  const previous = aggregate(previousRecords);
  const insights: InsightItem[] = [];

  const spendDelta = delta(current.spend, previous.spend) ?? 0;
  const clickDelta = delta(current.clicks, previous.clicks) ?? 0;
  if (spendDelta > 10 && clickDelta < spendDelta - 5) {
    insights.push({
      id: "spend-pressure",
      title: "O investimento cresceu acima do ganho de cliques",
      severity: "Alta",
      type: "Eficiência",
      summary:
        "O recorte atual indica pressão maior de investimento do que de resposta de clique.",
      evidence: `Investimento ${round(spendDelta)}% vs período anterior, enquanto cliques variaram ${round(clickDelta)}%.`,
      recommendation:
        "Revisar distribuição entre ad sets de menor CTR e realocar verba para os conjuntos com melhor resposta.",
      affectedScope: "Conta",
    });
  }

  if (current.frequency > 1.05) {
    insights.push({
      id: "frequency-alert",
      title: "A frequência média começou a subir",
      severity: "Média",
      type: "Pressão de entrega",
      summary:
        "A frequência consolidada sugere mais repetição de exposição dentro da mesma audiência.",
      evidence: `Frequência média atual de ${round(current.frequency)} no recorte filtrado.`,
      recommendation:
        "Avaliar refresh criativo e expansão de audiência nos grupos com CPM e frequência mais altos.",
      affectedScope: "Ad sets",
    });
  }

  const topCampaign = buildCampaignRanking(currentRecords)[0];
  if (topCampaign) {
    const topCampaignLabel = formatCampaignLabel(topCampaign.campaignName);
    insights.push({
      id: "top-campaign",
      title: `${topCampaignLabel} lidera o volume`,
      severity: "Baixa",
      type: "Volume",
      summary:
        "A campanha está sustentando a maior parte da resposta no período atual.",
      evidence: `${round(topCampaign.clicks)} cliques, CTR ${topCampaign.ctr}% e CPM ${topCampaign.cpm}.`,
      recommendation:
        "Usar essa campanha como referência para expansão de criativos e replicação de estrutura.",
      affectedScope: topCampaignLabel,
    });
  }

  const dominantChannel = channelBreakdown[0];
  if (dominantChannel) {
    insights.push({
      id: "channel-reading",
      title: `${dominantChannel.channel} concentra a entrega da conta`,
      severity: "Baixa",
      type: "Mix",
      summary:
        "O mix atual está concentrado em uma única frente de mídia no recorte filtrado.",
      evidence: `${dominantChannel.channel} soma ${round(dominantChannel.spend)} de investimento com CTR ${dominantChannel.ctr}%.`,
      recommendation:
        "Usar a leitura por campanha e ad set para priorização, já que o canal é concentrado.",
      affectedScope: dominantChannel.channel,
    });
  }

  insights.push({
    id: "seasonality",
    title: `Sazonalidade favorece ${seasonality.highWeekday} e ${seasonality.highMonth}`,
    severity: "Média",
    type: "Sazonalidade",
    summary:
      "Há um padrão recorrente de resposta que pode orientar a distribuição diária e semanal de orçamento.",
    evidence: `${seasonality.weekdaySummary} ${seasonality.monthSummary}`,
    recommendation:
      "Concentrar reforço de entrega nos picos observados e preservar cobertura mínima nos dias de vale.",
    affectedScope: "Calendário",
  });

  return insights.slice(0, 5);
}

export function buildDashboardState(
  filters: DashboardFilters,
  campaignRecords: CampaignRecord[] = [],
): DashboardState {
  const { filtered, previous } = getFilteredRecords(filters, campaignRecords);
  const availableChannels = uniqueValues(campaignRecords.map((record) => record.channel));
  const availableObjectives = uniqueValues(campaignRecords.map((record) => record.objective));
  const availableFunnelStages = uniqueValues(
    campaignRecords.map((record) => record.funnelStage),
  );
  const campaignOptions = Array.from(
    new Set(
      campaignRecords
        .filter((record) => {
          return (
            (filters.channel === "Todos" || record.channel === filters.channel) &&
            (filters.objective === "Todos" || record.objective === filters.objective) &&
            (filters.funnelStage === "Todos" || record.funnelStage === filters.funnelStage)
          );
        })
        .map((record) => record.campaignName),
    ),
  ).sort((left, right) => left.localeCompare(right));

  const adSetOptions = Array.from(
    new Set(
      campaignRecords
        .filter((record) => {
          return (
            (filters.channel === "Todos" || record.channel === filters.channel) &&
            (filters.campaign === "Todas" || record.campaignName === filters.campaign) &&
            (filters.objective === "Todos" || record.objective === filters.objective) &&
            (filters.funnelStage === "Todos" || record.funnelStage === filters.funnelStage)
          );
        })
        .map((record) => record.adSetName),
    ),
  ).sort((left, right) => left.localeCompare(right));

  const channelBreakdown = buildChannelBreakdown(filtered);
  const seasonality = buildSeasonality(filtered);

  return {
    filteredCount: filtered.length,
    availableCampaigns:
      campaignOptions.length > 0
        ? ["Todas", ...campaignOptions]
        : ["Todas", ...uniqueValues(campaignRecords.map((record) => record.campaignName))],
    availableAdSets:
      adSetOptions.length > 0
        ? ["Todos", ...adSetOptions]
        : ["Todos", ...uniqueValues(campaignRecords.map((record) => record.adSetName))],
    availableChannels,
    availableObjectives,
    availableFunnelStages,
    kpis: buildKpis(filtered, previous),
    timeSeries: buildTimeSeries(filtered),
    trendSeries: buildTrendSeries(filtered),
    channelBreakdown,
    campaignRanking: buildCampaignRanking(filtered),
    insights: buildInsights(filtered, previous, channelBreakdown, seasonality),
    correlationMatrix: buildCorrelationMatrix(filtered),
    scatterSeries: buildScatterSeries(filtered),
    seasonality,
    adSetAnalysis: buildAdSetAnalysis(filtered),
  };
}

export function getDefaultCustomDateRange(campaignRecords: CampaignRecord[]) {
  if (campaignRecords.length === 0) {
    const today = new Date();
    return {
      startDate: formatDateInputValue(addDays(today, -29)),
      endDate: formatDateInputValue(today),
    };
  }

  const maxDate = parseDate(campaignRecords[campaignRecords.length - 1].date);
  const minDate = parseDate(campaignRecords[0].date);
  const startDate = addDays(maxDate, -29);

  return {
    startDate: formatDateInputValue(startDate < minDate ? minDate : startDate),
    endDate: formatDateInputValue(maxDate),
  };
}
