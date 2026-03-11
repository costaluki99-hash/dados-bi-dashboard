import "server-only";

import { google } from "googleapis";
import type { CampaignRecord } from "@/lib/dashboard-data";

const defaultMediaRange = "'Página1'!A1:Z5000";
const previewImageCache = new Map<string, Promise<string>>();

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function parseNumber(value: string | undefined) {
  const sanitized = (value || "").trim().replace(/[^\d,.-]/g, "");
  if (!sanitized) {
    return 0;
  }

  if (sanitized.includes(",") && sanitized.includes(".")) {
    if (sanitized.lastIndexOf(",") > sanitized.lastIndexOf(".")) {
      return Number(sanitized.replace(/\./g, "").replace(",", ".")) || 0;
    }

    return Number(sanitized.replace(/,/g, "")) || 0;
  }

  if (sanitized.includes(",")) {
    return Number(sanitized.replace(",", ".")) || 0;
  }

  return Number(sanitized) || 0;
}

function titleCase(value: string) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function mapFunnelStage(objective: string) {
  const normalizedObjective = objective.toLowerCase();

  if (normalizedObjective.includes("alcance")) {
    return "Topo";
  }

  if (normalizedObjective.includes("trafe")) {
    return "Meio";
  }

  return "Meio";
}

function parseAdName(adName: string) {
  const tokens = adName.split("_").filter(Boolean);
  const coreTokens = tokens.slice(5);
  const campaignTokenCount = Math.max(2, coreTokens.length - 4);
  const campaignTokens = coreTokens.slice(0, campaignTokenCount);
  const adSetTokens = coreTokens.slice(campaignTokenCount, coreTokens.length - 1);
  const audienceToken =
    coreTokens.at(-4) || coreTokens[1] || coreTokens[0] || "Geral";
  const objective = titleCase(tokens[3] || "Alcance");

  return {
    channel: titleCase(tokens[1] || "Meta"),
    objective,
    funnelStage: mapFunnelStage(objective),
    audienceType: titleCase(audienceToken),
    campaignName: titleCase(campaignTokens.join(" ")) || titleCase(adName),
    adSetName: titleCase(adSetTokens.join(" ")) || titleCase(adName),
    adName: adName,
  };
}

function normalizePreviewAssetUrl(value: string) {
  return value
    .replace(/\\u002F/g, "/")
    .replace(/\\u0025/g, "%")
    .replace(/\\u0026/g, "&")
    .replace(/\\u003D/g, "=")
    .replace(/\\u002D/g, "-")
    .replace(/\\u005F/g, "_")
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&");
}

function extractAssetUrlFromMarkup(markup: string) {
  const patterns = [
    /https:\\\/\\\/[^"'\\\s<]*fbcdn\.net[^"'\\\s<]+/gi,
    /https:\/\/[^"'\\\s<]*fbcdn\.net[^"'\\\s<]+/gi,
  ];

  for (const pattern of patterns) {
    const matches = markup.match(pattern) || [];
    for (const candidate of matches) {
      const normalized = normalizePreviewAssetUrl(candidate);
      if (/\.(jpg|jpeg|png|webp)(\?|$)/i.test(normalized)) {
        return normalized;
      }
    }
  }

  return "";
}

async function fetchPreviewAssetUrl(previewUrl: string) {
  if (!previewUrl) {
    return "";
  }

  if (previewUrl.includes("fbcdn.net")) {
    return previewUrl;
  }

  try {
    const response = await fetch(previewUrl, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    const contentType = response.headers.get("content-type") || "";
    if (contentType.startsWith("image/") && response.url) {
      return response.url;
    }

    const markup = await response.text();
    return extractAssetUrlFromMarkup(markup);
  } catch {
    return "";
  }
}

async function resolvePreviewAssetUrl(previewUrl: string) {
  if (!previewUrl) {
    return "";
  }

  const cached = previewImageCache.get(previewUrl);
  if (cached) {
    return cached;
  }

  const request = fetchPreviewAssetUrl(previewUrl).catch(() => "");
  previewImageCache.set(previewUrl, request);
  return request;
}

async function getSheetRows(range: string) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!spreadsheetId || !clientEmail || !privateKey) {
    return [];
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const sheets = google.sheets({
    version: "v4",
    auth,
  });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  return (response.data.values ?? []).map((row) => row.map((cell) => String(cell)));
}

function findHeaderIndex(headers: string[], aliases: string[]) {
  for (const alias of aliases) {
    const index = headers.indexOf(alias);
    if (index !== -1) {
      return index;
    }
  }

  return -1;
}

async function mapRowsToCampaignRecords(rows: string[][]) {
  const [headerRow, ...dataRows] = rows;
  if (!headerRow || dataRows.length === 0) {
    return [];
  }

  const headers = headerRow.map(normalizeHeader);
  const indexByName = {
    date: findHeaderIndex(headers, ["date"]),
    adName: findHeaderIndex(headers, ["adname", "campaignname"]),
    spend: findHeaderIndex(headers, ["cost", "spend"]),
    reach: findHeaderIndex(headers, ["reach"]),
    frequency: findHeaderIndex(headers, ["frequency"]),
    impressions: findHeaderIndex(headers, ["impressions"]),
    cpm: findHeaderIndex(headers, ["cpmcostper1000impressions", "cpm"]),
    clicks: findHeaderIndex(headers, ["linkclicks", "clicks"]),
    ctr: findHeaderIndex(headers, ["ctrlinkclickthroughrate", "ctr"]),
    cpc: findHeaderIndex(headers, ["cpccostperlinkclick", "cpc"]),
    conversions: findHeaderIndex(headers, ["thruplayactions", "conversions"]),
    cpa: findHeaderIndex(headers, ["costperthruplay", "cpa"]),
    preview: findHeaderIndex(headers, ["preview", "creativepreviewurl"]),
    directImageUrl: findHeaderIndex(headers, [
      "creativeimageurl",
      "directimageurl",
      "imageurl",
      "thumbnailurl",
      "asseturl",
      "creativeasseturl",
    ]),
  };

  const requiredColumns = [
    indexByName.date,
    indexByName.adName,
    indexByName.spend,
    indexByName.impressions,
    indexByName.clicks,
  ];

  if (requiredColumns.some((index) => index === -1)) {
    return [];
  }

  const parsed = dataRows
    .map((row) => {
      const date = row[indexByName.date];
      const adName = row[indexByName.adName];

      if (!date || !adName) {
        return null;
      }

      const spend = parseNumber(row[indexByName.spend]);
      const reach = parseNumber(row[indexByName.reach]);
      const impressions = parseNumber(row[indexByName.impressions]);
      const clicks = parseNumber(row[indexByName.clicks]);
      const conversions = parseNumber(row[indexByName.conversions]);
      const cpm =
        indexByName.cpm !== -1 && row[indexByName.cpm]
          ? parseNumber(row[indexByName.cpm])
          : impressions === 0
            ? 0
            : (spend / impressions) * 1000;
      const ctr =
        indexByName.ctr !== -1 && row[indexByName.ctr]
          ? parseNumber(row[indexByName.ctr])
          : impressions === 0
            ? 0
            : (clicks / impressions) * 100;
      const cpc =
        indexByName.cpc !== -1 && row[indexByName.cpc]
          ? parseNumber(row[indexByName.cpc])
          : clicks === 0
            ? 0
            : spend / clicks;
      const frequency =
        indexByName.frequency !== -1 && row[indexByName.frequency]
          ? parseNumber(row[indexByName.frequency])
          : reach === 0
            ? 0
            : impressions / reach;
      const cpa =
        indexByName.cpa !== -1 && row[indexByName.cpa]
          ? parseNumber(row[indexByName.cpa])
          : conversions === 0
            ? 0
            : spend / conversions;

      return {
        date,
        ...parseAdName(adName),
        creativePreviewUrl: row[indexByName.preview] || "",
        creativeImageUrl:
          (indexByName.directImageUrl !== -1 && row[indexByName.directImageUrl]) || "",
        spend,
        reach,
        frequency,
        impressions,
        clicks,
        ctr,
        cpc,
        cpm,
        conversions,
        cpa,
        revenue: 0,
        roas: 0,
      } satisfies CampaignRecord;
    })
    .filter((record): record is CampaignRecord => record !== null)
    .sort((left, right) => left.date.localeCompare(right.date));

  const uniquePreviewUrls = uniqueNonEmptyValues(
    parsed
      .filter((record) => !record.creativeImageUrl)
      .map((record) => record.creativePreviewUrl),
  );
  const resolvedPreviewAssets = new Map<string, string>();

  await Promise.all(
    uniquePreviewUrls.map(async (previewUrl) => {
      resolvedPreviewAssets.set(
        previewUrl,
        await resolvePreviewAssetUrl(previewUrl),
      );
    }),
  );

  return parsed.map((record) => ({
    ...record,
    creativeImageUrl:
      record.creativeImageUrl ||
      resolvedPreviewAssets.get(record.creativePreviewUrl) ||
      "",
  }));
}

function uniqueNonEmptyValues(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

export async function getCampaignRecordsFromSheet() {
  const range = process.env.GOOGLE_SHEETS_MEDIA_RANGE || defaultMediaRange;

  try {
    const rows = await getSheetRows(range);
    return await mapRowsToCampaignRecords(rows);
  } catch {
    return [];
  }
}
