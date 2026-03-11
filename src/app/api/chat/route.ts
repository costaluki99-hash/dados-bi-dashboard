import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { formatCampaignLabel } from "@/lib/dashboard-data";
import { getCampaignRecordsFromSheet } from "@/lib/google-sheets";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const SYSTEM_PROMPT = `Você é um analista de mídia digital especialista em Meta Ads e campanhas de awareness. Seu nome é "IguatemIA".

Você tem acesso aos dados reais de campanhas do usuário e deve fornecer insights acionáveis, recomendações de otimização e análises em português brasileiro.

Regras:
- Sempre responda em português brasileiro
- Seja conciso mas completo
- Use dados concretos quando disponíveis
- Foque em métricas de awareness (impressões, alcance, frequência, CPM)
- Dê recomendações práticas e diretas
- Use emojis moderadamente para tornar a leitura agradável
- Quando não tiver dados suficientes, seja transparente
- Formate números no padrão brasileiro (1.000,00)
`;

function buildDataContext(records: { campaignName: string; adSetName: string; adName: string; impressions: number; reach: number; spend: number; clicks: number; frequency: number; date: string }[]) {
  // Aggregate by campaign
  const campaigns = new Map<string, { impressions: number; reach: number; spend: number; clicks: number; ads: Set<string> }>();
  
  for (const r of records) {
    if (!r.campaignName || r.campaignName === "N/A") continue;
    const campaignLabel = formatCampaignLabel(r.campaignName);
    const existing = campaigns.get(campaignLabel) || { impressions: 0, reach: 0, spend: 0, clicks: 0, ads: new Set<string>() };
    existing.impressions += r.impressions || 0;
    existing.reach += r.reach || 0;
    existing.spend += r.spend || 0;
    existing.clicks += r.clicks || 0;
    if (r.adName && r.adName !== "N/A") existing.ads.add(r.adName);
    campaigns.set(campaignLabel, existing);
  }

  const lines: string[] = ["=== DADOS DAS CAMPANHAS DO USUÁRIO ===\n"];
  
  for (const [name, data] of campaigns) {
    const ctr = data.impressions > 0 ? ((data.clicks / data.impressions) * 100).toFixed(2) : "0";
    const cpc = data.clicks > 0 ? (data.spend / data.clicks).toFixed(2) : "N/A";
    const cpm = data.impressions > 0 ? ((data.spend / data.impressions) * 1000).toFixed(2) : "N/A";
    
    lines.push(`Campanha: ${name}`);
    lines.push(`  Impressões: ${data.impressions.toLocaleString("pt-BR")}`);
    lines.push(`  Alcance: ${data.reach.toLocaleString("pt-BR")}`);
    lines.push(`  Cliques: ${data.clicks.toLocaleString("pt-BR")}`);
    lines.push(`  Gasto: R$ ${data.spend.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`);
    lines.push(`  CTR: ${ctr}%`);
    lines.push(`  CPC: R$ ${cpc}`);
    lines.push(`  CPM: R$ ${cpm}`);
    lines.push(`  Anúncios: ${data.ads.size} (${Array.from(data.ads).join(", ")})`);
    lines.push("");
  }

  lines.push(`Total de registros: ${records.length}`);
  lines.push(`Período: ${records.length > 0 ? records[0].date : "N/A"} a ${records.length > 0 ? records[records.length - 1].date : "N/A"}`);

  return lines.join("\n");
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages array is required" }, { status: 400 });
    }

    // Fetch real campaign data for context
    let dataContext = "";
    try {
      const records = await getCampaignRecordsFromSheet();
      dataContext = buildDataContext(records);
    } catch {
      dataContext = "Dados de campanhas não disponíveis no momento.";
    }

    const fullSystemPrompt = `${SYSTEM_PROMPT}\n\n${dataContext}`;

    // Build conversation history for Gemini
    const contents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents,
      config: {
        systemInstruction: fullSystemPrompt,
        maxOutputTokens: 1024,
        temperature: 0.7,
      },
    });

    const text = response.text || "Desculpe, não consegui gerar uma resposta.";
    return NextResponse.json({ message: text });
  } catch (error: any) {
    console.error("Chat API error:", error);
    const isQuota = error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED");
    
    if (isQuota) {
      return NextResponse.json(
        { error: "Limite de requisições atingido. Aguarde alguns segundos e tente novamente. 🕐" },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: error?.message || "Erro interno ao processar a mensagem." },
      { status: 500 }
    );
  }
}
