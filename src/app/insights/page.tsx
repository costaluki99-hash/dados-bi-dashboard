import { getCampaignRecordsFromSheet } from "@/lib/google-sheets";
import { buildDashboardState, getDefaultCustomDateRange } from "@/lib/dashboard-data";
import { ArrowRight, Lightbulb } from "lucide-react";

export const revalidate = 300;

export default async function InsightsPage() {
  const records = await getCampaignRecordsFromSheet();
  const defaultDate = getDefaultCustomDateRange(records);
  
  const state = buildDashboardState({
    period: "Últimos 30 dias",
    channel: "Todos",
    campaign: "Todas",
    adSet: "Todos",
    objective: "Todos",
    funnelStage: "Todos",
    customStartDate: defaultDate.startDate,
    customEndDate: defaultDate.endDate,
  }, records);

  const getTagStyle = (severity: string, index: number) => {
    const isFirst = index === 0;
    const isSecond = index === 1;

    if (isFirst) {
      return {
        label: "OPORTUNIDADE",
        classes: "bg-emerald-100 text-emerald-700",
      };
    }
    if (isSecond) {
      return {
        label: "ALERTA DE SATURAÇÃO",
        classes: "bg-amber-100 text-amber-700",
      };
    }
    if (severity === "Alta") {
      return {
        label: "ALERTA CRÍTICO",
        classes: "bg-rose-100 text-rose-700",
      };
    }
    
    return {
      label: "DESCOBERTA",
      classes: "bg-blue-100 text-blue-700",
    };
  };

  return (
    <div className="flex h-full w-full flex-col">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Insights Automáticos de IA
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Recomendações e avisos gerados através de análise estatística de correlações e histórico
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {state.insights.map((insight, idx) => {
          const tag = getTagStyle(insight.severity, idx);
          
          return (
            <div
              key={insight.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/60 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <span
                  className={`inline-block rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tag.classes}`}
                >
                  {tag.label}
                </span>

                <h3 className="mt-4 text-base font-bold leading-tight text-slate-900">
                  {insight.title}
                </h3>
                
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {insight.summary}
                </p>

                <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3 border border-slate-100">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                    <Lightbulb className="h-3.5 w-3.5" />
                    EVIDÊNCIA
                  </span>
                  <p className="text-sm italic text-slate-600">
                    &ldquo;{insight.evidence}&rdquo;
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <button className="group flex w-full items-center justify-between text-sm font-semibold text-emerald-600 transition-colors hover:text-emerald-700">
                  <span>Ver recomendação</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
