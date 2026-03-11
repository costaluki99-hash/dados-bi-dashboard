const highlights = [
  "Base conectada ao Google Sheets, usando a planilha como fonte única da visão de mídia e da análise de ad sets.",
  "Engine de insights baseada em regras de negócio e leitura estatística de desvio, baseline e eficiência.",
  "Camada analítica com correlação de Pearson, tendência por média móvel e padrões sazonais por mês e dia da semana.",
];

const decisions = [
  {
    title: "Narrativa de analista/BI",
    description:
      "A interface foi pensada para leitura de performance, diagnóstico e priorização de ação, não como um SaaS genérico.",
  },
  {
    title: "Explicabilidade acima de automação opaca",
    description:
      "Todo insight mostra evidência, contexto e recomendação. O objetivo é parecer um dashboard confiável em portfólio.",
  },
  {
    title: "Planilha real como origem",
    description:
      "A aplicação passou a depender só da planilha, preservando consistência entre dashboard, filtros e análise de ad sets.",
  },
];

export default function CasePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#fef3c7_0%,#f8fafc_34%,#e2e8f0_100%)] px-6 py-12 text-slate-950">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <header className="grid gap-6 rounded-[32px] border border-white/50 bg-white/75 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur">
          <span className="w-fit rounded-full bg-amber-300 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-900">
            Media BI Case
          </span>
          <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
            <div className="space-y-4">
            </div>
            <dl className="grid gap-4 rounded-[28px] bg-slate-950 p-6 text-slate-50">
              <div>
                <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Objetivo
                </dt>
                <dd className="mt-2 text-lg font-medium">
                  Mostrar capacidade de transformar dados de mídia em leitura
                  acionável.
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Escopo
                </dt>
                <dd className="mt-2 text-lg font-medium">
                  Frontend em Next.js, sem backend próprio, com leitura server-side do Google Sheets.
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <article
              key={item}
              className="rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur"
            >
              <p className="text-sm leading-7 text-slate-700">{item}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 rounded-[32px] border border-white/50 bg-white/80 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur">
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
              Como o dashboard foi pensado
            </span>
            <h2 className="text-3xl font-semibold tracking-[-0.03em]">
              Decisões de produto e análise
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {decisions.map((decision) => (
              <article
                key={decision.title}
                className="rounded-[28px] bg-slate-100 p-6"
              >
                <h3 className="text-lg font-semibold text-slate-950">
                  {decision.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  {decision.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-[32px] border border-slate-200/70 bg-slate-950 p-8 text-slate-50 shadow-[0_30px_80px_rgba(15,23,42,0.18)]">
            <span className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Stack
            </span>
            <ul className="mt-5 grid gap-4 text-sm leading-7 text-slate-300">
              <li>Next.js + TypeScript para a aplicação.</li>
              <li>Tailwind CSS para direção visual e composição responsiva.</li>
              <li>Recharts para séries temporais, ranking e dispersão.</li>
              <li>Google Sheets API para leitura da base de mídia e previews criativos.</li>
            </ul>
          </article>
          <article className="rounded-[32px] border border-slate-200/70 bg-white/85 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)]">
            <span className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Valor para portfólio
            </span>
            <p className="mt-5 text-sm leading-7 text-slate-700">
              O projeto mostra domínio de interface analítica, raciocínio de
              negócio em mídia e capacidade de transformar métricas isoladas em
              leitura operacional. A camada de insights automáticos adiciona
              profundidade e diferencia o case de dashboards meramente visuais.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
