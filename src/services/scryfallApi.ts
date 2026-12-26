import type { MtgCard, SearchFilters, SearchResult } from "../types/mtg";

export const SCRYFALL_SEARCH_URL = "https://api.scryfall.com/cards/search";

export class ScryfallError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ScryfallError";
    this.status = status;
  }
}

export function buildScryfallQuery(filters: SearchFilters): string {
  const parts: string[] = [];
  const text = filters.text.trim();
  if (text) {
    parts.push(text.includes(" ") ? `"${text.replace(/"/g, "")}"` : text);
  }
  if (filters.colorless) {
    parts.push("c:c");
  } else if (filters.colors.length > 0) {
    parts.push(`c<=${filters.colors.join("").toLowerCase()}`);
  }
  if (filters.rarity) {
    parts.push(`r:${filters.rarity}`);
  }
  if (filters.manaValue !== null && Number.isFinite(filters.manaValue)) {
    parts.push(`mv${filters.manaOp}${Math.max(0, Math.floor(filters.manaValue))}`);
  }
  if (parts.length === 0) {
    parts.push("game:paper");
  }
  return parts.join(" ");
}

export function buildSearchUrl(filters: SearchFilters): string {
  const params = new URLSearchParams({
    q: buildScryfallQuery(filters),
    unique: "cards",
    order: "edhrec",
  });
  return `${SCRYFALL_SEARCH_URL}?${params.toString()}`;
}

interface RawFace {
  image_uris?: Record<string, string | undefined>;
  oracle_text?: string;
  mana_cost?: string;
  type_line?: string;
  power?: string;
  toughness?: string;
  artist?: string;
}

interface RawCard {
  id?: string;
  name?: string;
  mana_cost?: string;
  cmc?: number;
  type_line?: string;
  oracle_text?: string;
  power?: string;
  toughness?: string;
  colors?: string[];
  color_identity?: string[];
  rarity?: string;
  set_name?: string;
  set?: string;
  artist?: string;
  image_uris?: Record<string, string | undefined>;
  card_faces?: RawFace[];
  prices?: { usd?: string | null; usd_foil?: string | null; eur?: string | null };
  legalities?: Record<string, string>;
  scryfall_uri?: string;
}

export function normalizeCard(raw: RawCard): MtgCard | null {
  if (!raw?.id || !raw.name) return null;
  const face = raw.card_faces?.[0];
  const images = raw.image_uris ?? face?.image_uris ?? {};
  const oracle =
    raw.oracle_text ??
    raw.card_faces?.map((f) => f.oracle_text ?? "").filter(Boolean).join("\n//\n") ??
    "";
  return {
    id: raw.id,
    name: raw.name,
    manaCost: raw.mana_cost ?? face?.mana_cost ?? "",
    cmc: typeof raw.cmc === "number" ? raw.cmc : 0,
    typeLine: raw.type_line ?? face?.type_line ?? "",
    oracleText: oracle,
    power: raw.power ?? face?.power,
    toughness: raw.toughness ?? face?.toughness,
    colors: raw.colors ?? raw.color_identity ?? [],
    rarity: raw.rarity ?? "common",
    setName: raw.set_name ?? "",
    setCode: (raw.set ?? "").toUpperCase(),
    artist: raw.artist ?? face?.artist ?? "",
    imageSmall: images.small ?? images.normal ?? "",
    imageNormal: images.normal ?? images.large ?? images.small ?? "",
    imageArt: images.art_crop ?? images.normal ?? "",
    prices: {
      usd: raw.prices?.usd ?? null,
      usdFoil: raw.prices?.usd_foil ?? null,
      eur: raw.prices?.eur ?? null,
    },
    legalities: raw.legalities ?? {},
    scryfallUri: raw.scryfall_uri ?? "",
  };
}

export function normalizeSearchResponse(raw: unknown): SearchResult {
  const data = raw as { data?: RawCard[]; total_cards?: number; has_more?: boolean } | null;
  const list = Array.isArray(data?.data) ? data.data : [];
  const cards = list.map(normalizeCard).filter((c): c is MtgCard => c !== null);
  return {
    cards,
    totalCards: typeof data?.total_cards === "number" ? data.total_cards : cards.length,
    hasMore: Boolean(data?.has_more),
  };
}

export async function searchCards(filters: SearchFilters, signal?: AbortSignal): Promise<SearchResult> {
  const response = await fetch(buildSearchUrl(filters), {
    headers: { Accept: "application/json" },
    signal,
  });

  if (response.status === 404) {
    return { cards: [], totalCards: 0, hasMore: false };
  }
  if (response.status === 429) {
    throw new ScryfallError("Limite de requisições da Scryfall atingido. Aguarde alguns segundos.", 429);
  }
  if (!response.ok) {
    let details: string;
    try {
      const body = (await response.json()) as { details?: string };
      details = body?.details ?? "";
    } catch {
      details = "";
    }
    throw new ScryfallError(
      details || `Falha ao consultar a Scryfall (HTTP ${response.status}).`,
      response.status,
    );
  }
  const json: unknown = await response.json();
  return normalizeSearchResponse(json);
}
