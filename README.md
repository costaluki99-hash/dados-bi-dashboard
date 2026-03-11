# Pulseboard

Dashboard mock de BI para mídia criado como projeto de portfólio. A aplicação lê uma planilha do Google Sheets como fonte única de dados, monta a visão geral da campanha e abre uma aba de análise de ad sets com preview criativo.

## Stack

- Next.js 16 + TypeScript
- Tailwind CSS
- Recharts
- Google Sheets API

## O que o projeto mostra

- KPIs de mídia com comparação vs período anterior
- Filtros globais por período, canal, campanha, objetivo e etapa do funil
- Insights automáticos explicáveis com evidência e recomendação
- Matriz de correlação, scatter plots e tendência com média móvel
- Leitura sazonal por dia da semana e por mês
- Cards de ad set com miniatura derivada da coluna `Creative Image URL` ou, na ausência dela, da coluna `Preview`
- Página `/case` com racional do projeto para apresentação em portfólio

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Verificação

```bash
npm run lint
npm run build
```

## Google Sheets como base

O dashboard usa uma aba do Google Sheets como fonte da visão de mídia e da análise de ad sets.

1. Crie uma service account no Google Cloud com acesso de leitura ao Sheets.
2. Compartilhe a planilha com o e-mail da service account.
3. Copie `.env.example` para `.env.local`.
4. Preencha os campos de credencial e o range da aba.

Cabeçalhos esperados na planilha:

```text
Date | Ad name | Cost | Reach | Frequency | Impressions | CPM (cost per 1000 impressions) | Link clicks | CTR (link click-through rate) | CPC (cost per link click) | ThruPlay actions | Cost per ThruPlay | Preview | Creative Image URL
```

O range padrão é `Página1!A1:Z5000`. Se a coluna `Creative Image URL` estiver preenchida com a URL direta do asset, o dashboard usa essa imagem. Se não estiver, ele tenta resolver a miniatura a partir da coluna `Preview`.
