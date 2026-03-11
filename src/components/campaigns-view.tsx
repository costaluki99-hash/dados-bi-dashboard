"use client";

import { useState, useMemo } from "react";
import {
  CampaignRecord,
  campaignCategoryOptions,
  campaignTypeOptions,
  getCampaignMeta,
  getDefaultCustomDateRange,
  type CampaignType,
} from "@/lib/dashboard-data";
import { Building2, ChevronDown, Megaphone, Lightbulb } from "lucide-react";

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function getPeriodLength(period: string) {
  if (period === "Personalizado") return 0;
  if (period === "Últimos 7 dias") return 7;
  if (period === "Últimos 30 dias") return 30;
  if (period === "Últimos 90 dias") return 90;
  if (period === "Últimos 180 dias") return 180;
  if (period === "Últimos 365 dias") return 365;
  return 30; // default
}

export function CampaignsView({ records }: { records: CampaignRecord[] }) {
  const [selectedType, setSelectedType] = useState<CampaignType>("Always On");
  const [selectedCampaign, setSelectedCampaign] = useState<string>("Todas as Campanhas");
  const [period, setPeriod] = useState<string>("Últimos 30 dias");
  const [customRange, setCustomRange] = useState(() => getDefaultCustomDateRange(records));

  const campaignPeriodOptions = [
    "Últimos 7 dias",
    "Últimos 30 dias",
    "Personalizado",
  ];

  const dateRange = useMemo(() => {
    let start: Date;
    let end: Date;

    if (period === "Personalizado") {
      start = parseDate(customRange.startDate);
      end = parseDate(customRange.endDate);
    } else {
      const days = getPeriodLength(period);
      end = new Date();
      start = new Date();
      start.setDate(start.getDate() - days);
    }
    
    // reset times for clean boundaries
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    
    return { start, end };
  }, [period, customRange]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const recDate = parseDate(r.date);
      recDate.setHours(12, 0, 0, 0);
      return recDate >= dateRange.start && recDate <= dateRange.end;
    });
  }, [records, dateRange]);

  const availableCampaigns = useMemo(() => {
    const categories = new Set<string>();

    for (const record of filteredRecords) {
      if (!record.campaignName || record.campaignName === "N/A") continue;

      const meta = getCampaignMeta(record.campaignName);
      if (meta.type === selectedType) {
        categories.add(meta.category);
      }
    }

    return campaignCategoryOptions.filter((category) => categories.has(category));
  }, [filteredRecords, selectedType]);

  const activeSelectedCampaign = availableCampaigns.some(
    (campaign) => campaign === selectedCampaign,
  )
    ? selectedCampaign
    : "Todas as Campanhas";

  const campaignsMap = useMemo(() => {
    const map = new Map<string, { 
      campaignName: string; 
      type: CampaignType;
      impressions: number; 
      reach: number; 
      spend: number; 
      clicks: number;
      ads: Map<string, { adName: string; impressions: number; reach: number; spend: number; clicks: number }>;
    }>();
    
    for (const r of filteredRecords) {
      if (!r.campaignName || r.campaignName === "N/A") continue;

      const meta = getCampaignMeta(r.campaignName);
      if (meta.type !== selectedType) {
        continue;
      }

      if (
        activeSelectedCampaign !== "Todas as Campanhas" &&
        meta.category !== activeSelectedCampaign
      ) {
        continue;
      }

      const key = `${meta.type}:${meta.category}`;
      const existing = map.get(key) || {
        campaignName: meta.category,
        type: meta.type,
        impressions: 0,
        reach: 0,
        spend: 0,
        clicks: 0,
        ads: new Map(),
      };
      
      existing.impressions += r.impressions || 0;
      existing.reach += r.reach || 0;
      existing.spend += r.spend || 0;
      existing.clicks += r.clicks || 0;
      
      if (r.adName && r.adName !== "N/A") {
        const adKey = r.adName;
        const existingAd = existing.ads.get(adKey) || {
           adName: r.adName,
           impressions: 0,
           reach: 0,
           spend: 0,
           clicks: 0,
        };
        existingAd.impressions += r.impressions || 0;
        existingAd.reach += r.reach || 0;
        existingAd.spend += r.spend || 0;
        existingAd.clicks += r.clicks || 0;
        existing.ads.set(adKey, existingAd);
      }

      map.set(key, existing);
    }
    
    return Array.from(map.values()).map(c => ({
      ...c,
      ads: Array.from(c.ads.values()).sort((a,b) => b.impressions - a.impressions)
    })).sort((a, b) => b.impressions - a.impressions);
  }, [filteredRecords, selectedType, activeSelectedCampaign]);

  const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

  return (
    <div className="space-y-8">
      {/* ── Filter Bar ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[190px]">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Tipo
            </p>
            <div className="relative">
              <select
                className="block w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value as CampaignType);
                  setSelectedCampaign("Todas as Campanhas");
                }}
              >
                {campaignTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Campanha
            </p>
            <select
              className="block w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
              value={activeSelectedCampaign}
              onChange={(e) => setSelectedCampaign(e.target.value)}
              title={activeSelectedCampaign}
            >
              <option value="Todas as Campanhas">Todas as Campanhas</option>
              {availableCampaigns.map((camp) => (
                <option key={camp} value={camp}>{camp}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div className="relative w-[180px]">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Período
            </p>
            <select
              className="block w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              {campaignPeriodOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
          </div>

          {period === "Personalizado" && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                Intervalo
              </p>
              <div className="flex items-center gap-2">
              <input
                type="date"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                value={customRange.startDate}
                onChange={(e) => setCustomRange(prev => ({ ...prev, startDate: e.target.value }))}
              />
              <span className="text-slate-400 text-sm">até</span>
              <input
                type="date"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                value={customRange.endDate}
                min={customRange.startDate}
                onChange={(e) => setCustomRange(prev => ({ ...prev, endDate: e.target.value }))}
              />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Campaign Sections ── */}
      {campaignsMap.length > 0 ? (
        <div className="space-y-10">
          {campaignsMap.map((campaign, idx) => (
            <section
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
            >
              {/* Campaign Header */}
              <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-6 py-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-base font-bold text-slate-900" title={campaign.campaignName}>
                      {campaign.campaignName}
                    </h2>
                    <span className="inline-flex rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                      {campaign.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Campaign Total — Full-width summary strip */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-px bg-slate-100 border-b border-slate-100">
                <div className="flex flex-col bg-white p-5">
                  <span className="text-xs font-medium text-slate-500 mb-1">Impressões</span>
                  <span className="text-xl font-bold text-slate-900" title={number.format(campaign.impressions)}>
                    {number.format(campaign.impressions)}
                  </span>
                </div>
                <div className="flex flex-col bg-white p-5">
                  <span className="text-xs font-medium text-slate-500 mb-1">Alcance</span>
                  <span className="text-xl font-bold text-slate-900" title={number.format(campaign.reach)}>
                    {number.format(campaign.reach)}
                  </span>
                </div>
                <div className="flex flex-col bg-white p-5">
                  <span className="text-xs font-medium text-slate-500 mb-1">Cliques</span>
                  <span className="text-xl font-bold text-slate-900" title={number.format(campaign.clicks)}>
                    {number.format(campaign.clicks)}
                  </span>
                </div>
                <div className="flex flex-col bg-white p-5">
                  <span className="text-xs font-medium text-blue-600 mb-1">CTR</span>
                  <span className="text-xl font-bold text-blue-700">
                    {campaign.impressions > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) : "0.00"}%
                  </span>
                </div>
                <div className="flex flex-col bg-white p-5">
                  <span className="text-xs font-medium text-slate-500 mb-1">Frequência</span>
                  <span className="text-xl font-bold text-slate-900">
                    {campaign.reach > 0 ? (campaign.impressions / campaign.reach).toFixed(2) : "0.00"}
                  </span>
                </div>
                <div className="flex flex-col bg-orange-50 p-5">
                  <span className="text-xs font-medium text-orange-600 mb-1">Investimento</span>
                  <span className="text-xl font-bold text-orange-700" title={currency.format(campaign.spend)}>
                    {currency.format(campaign.spend)}
                  </span>
                </div>
              </div>

              {/* Ad Cards Grid */}
              <div className="p-6">
                {campaign.ads.length > 0 && (
                  <div className="mb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Anúncios ({campaign.ads.length})
                    </h3>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {campaign.ads.map((ad, adIdx) => {
                    const ctr = ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : "0.00";
                    const cpc = ad.clicks > 0 ? currency.format(ad.spend / ad.clicks) : "—";
                    return (
                      <div
                        key={adIdx}
                        className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:shadow-md hover:border-orange-200"
                      >
                        {/* Ad Name */}
                        <div className="flex items-center gap-3 mb-4">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 transition-colors group-hover:bg-orange-50 group-hover:text-orange-600">
                            <Megaphone className="h-4 w-4" />
                          </div>
                          <h4
                            className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug min-w-0"
                            title={ad.adName}
                          >
                            {ad.adName}
                          </h4>
                        </div>

                        {/* 2x3 micro-metrics */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                            <div className="text-[10px] font-medium text-slate-400 mb-0.5">Impressões</div>
                            <div className="text-sm font-bold text-slate-900">{number.format(ad.impressions)}</div>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                            <div className="text-[10px] font-medium text-slate-400 mb-0.5">Alcance</div>
                            <div className="text-sm font-bold text-slate-900">{number.format(ad.reach)}</div>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                            <div className="text-[10px] font-medium text-slate-400 mb-0.5">Cliques</div>
                            <div className="text-sm font-bold text-slate-900">{number.format(ad.clicks)}</div>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                            <div className="text-[10px] font-medium text-slate-400 mb-0.5">CTR</div>
                            <div className="text-sm font-bold text-blue-600">{ctr}%</div>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                            <div className="text-[10px] font-medium text-slate-400 mb-0.5">CPC</div>
                            <div className="text-sm font-bold text-slate-900">{cpc}</div>
                          </div>
                          <div className="rounded-xl bg-orange-50 px-3 py-2.5">
                            <div className="text-[10px] font-medium text-orange-500 mb-0.5">Gasto</div>
                            <div className="text-sm font-bold text-orange-700">{currency.format(ad.spend)}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Insights Box — Full-width at bottom */}
                {campaign.ads.length > 1 && (
                  <div className="mt-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-teal-50/40 p-5 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <Lightbulb className="h-4 w-4" />
                      </div>
                      <h4 className="text-sm font-bold text-emerald-900">Insights</h4>
                    </div>
                    <p className="text-[13px] leading-relaxed text-emerald-800">
                      {(() => {
                        const topImp = campaign.ads.reduce((p, c) => p.impressions > c.impressions ? p : c);
                        const bestCtr = campaign.ads.reduce((p, c) => {
                          const pCtr = p.impressions > 0 ? p.clicks / p.impressions : 0;
                          const cCtr = c.impressions > 0 ? c.clicks / c.impressions : 0;
                          return pCtr > cCtr ? p : c;
                        });
                        const ctrValue = bestCtr.impressions > 0 ? (bestCtr.clicks / bestCtr.impressions * 100).toFixed(2) : "0";
                        const cheapestCpc = campaign.ads.reduce((p, c) => {
                          const pCpc = p.clicks > 0 ? p.spend / p.clicks : Infinity;
                          const cCpc = c.clicks > 0 ? c.spend / c.clicks : Infinity;
                          return pCpc < cCpc ? p : c;
                        });

                        if (topImp.adName === bestCtr.adName && topImp.adName === cheapestCpc.adName) {
                          return `O anúncio "${topImp.adName}" domina a campanha com maior tração. Ele engloba a maior parcela de público em impressões, atrai um forte CTR (${ctrValue}%) e mantém o orçamento sob controle (menor custo por clique). Sem dúvida a melhor conversão do orçamento da campanha.`;
                        } else if (bestCtr.adName === cheapestCpc.adName) {
                          return `Atenção: O anúncio "${bestCtr.adName}" apresentou a retenção de atenção e atração mais eficientes (CTR de ${ctrValue}%) cobrando o menor valor em custo por clique. Porém, "${topImp.adName}" recebe a maior parte das impressões globais. Se a entrega escalar "${bestCtr.adName}", os números tendem a baratear o conjunto em geral.`;
                        } else if (topImp.adName !== bestCtr.adName) {
                          return `Há grande fragmentação entre suas peças. O Meta Ads prioriza a entrega pesada para "${topImp.adName}", no entanto o magnetismo do texto/imagem no anúncio "${bestCtr.adName}" gerou um engajamento superior no índice de cliques (${ctrValue}%). É válido acompanhar e considerar forçar a verba nas pontas com CTR de atração maior.`;
                        } else {
                          return `O comportamento desta campanha está distribuído: "${topImp.adName}" tem volume escalável na base fria, mas os resultados financeiros da entrada do lead estão fragmentados em outras peças menores. É ideal acompanhar a variação que manteve menor CPC para mitigar desperdícios de tráfego.`;
                        }
                      })()}
                    </p>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <Building2 className="mx-auto h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-sm font-medium text-slate-900">Nenhuma Campanha encontrada</h3>
          <p className="mt-1 text-sm text-slate-500">
            Não encontramos resultados para {activeSelectedCampaign === "Todas as Campanhas" ? `o tipo "${selectedType}"` : `a campanha "${activeSelectedCampaign}" dentro de "${selectedType}"`}.
          </p>
        </div>
      )}
    </div>
  );
}
