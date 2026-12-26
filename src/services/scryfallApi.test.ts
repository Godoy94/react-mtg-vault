import { describe, expect, it, vi } from "vitest";
import type { SearchFilters } from "../types/mtg";
import { RAW_BOLT, RAW_DFC, RAW_SEARCH } from "../test/fixtures";
import {
  ScryfallError,
  buildScryfallQuery,
  buildSearchUrl,
  normalizeCard,
  normalizeSearchResponse,
  searchCards,
} from "./scryfallApi";

const base: SearchFilters = { text: "", colors: [], colorless: false, rarity: "", manaOp: "=", manaValue: null };

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("buildScryfallQuery", () => {
  it("usa game:paper quando não há filtros", () => {
    expect(buildScryfallQuery(base)).toBe("game:paper");
  });

  it("coloca frases com espaço entre aspas", () => {
    expect(buildScryfallQuery({ ...base, text: "lightning bolt" })).toBe('"lightning bolt"');
  });

  it("mantém termos simples e sintaxe da Scryfall sem aspas", () => {
    expect(buildScryfallQuery({ ...base, text: "t:dragon" })).toBe("t:dragon");
  });

  it("monta filtro de cores com c<=", () => {
    expect(buildScryfallQuery({ ...base, colors: ["W", "U"] })).toBe("c<=wu");
  });

  it("usa c:c para cartas incolores e ignora cores marcadas", () => {
    expect(buildScryfallQuery({ ...base, colorless: true, colors: ["R"] })).toBe("c:c");
  });

  it("combina raridade e valor de mana", () => {
    expect(buildScryfallQuery({ ...base, text: "elf", rarity: "mythic", manaOp: "<=", manaValue: 3 })).toBe(
      "elf r:mythic mv<=3",
    );
  });

  it("gera URL com unique=cards e consulta codificada", () => {
    const url = buildSearchUrl({ ...base, text: "dragon", rarity: "rare" });
    expect(url.startsWith("https://api.scryfall.com/cards/search?")).toBe(true);
    const params = new URL(url).searchParams;
    expect(params.get("q")).toBe("dragon r:rare");
    expect(params.get("unique")).toBe("cards");
  });
});

describe("normalizeCard", () => {
  it("normaliza uma carta comum", () => {
    const card = normalizeCard(RAW_BOLT)!;
    expect(card.name).toBe("Lightning Bolt");
    expect(card.imageSmall).toBe("https://img.test/bolt-small.jpg");
    expect(card.prices.usd).toBe("1.50");
    expect(card.setCode).toBe("M11");
  });

  it("usa a primeira face para cartas de duas faces", () => {
    const card = normalizeCard(RAW_DFC)!;
    expect(card.imageNormal).toBe("https://img.test/delver-normal.jpg");
    expect(card.manaCost).toBe("{U}");
    expect(card.oracleText).toContain("//");
    expect(card.colors).toEqual(["U"]);
    expect(card.artist).toBe("Nils Hamm");
  });

  it("descarta itens sem id ou nome", () => {
    expect(normalizeCard({ name: "Sem id" })).toBeNull();
  });

  it("retorna lista vazia para resposta inválida", () => {
    expect(normalizeSearchResponse(null)).toEqual({ cards: [], totalCards: 0, hasMore: false });
    expect(normalizeSearchResponse({ data: "x" }).cards).toEqual([]);
  });
});

describe("searchCards", () => {
  it("retorna cartas normalizadas em caso de sucesso", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(RAW_SEARCH));
    vi.stubGlobal("fetch", fetchMock);
    const result = await searchCards({ ...base, text: "dragon" });
    expect(result.cards).toHaveLength(2);
    expect(result.totalCards).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("trata 404 da Scryfall como resultado vazio", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ object: "error" }, 404)));
    await expect(searchCards(base)).resolves.toEqual({ cards: [], totalCards: 0, hasMore: false });
  });

  it("lança erro amigável quando o limite de requisições é atingido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 429)));
    await expect(searchCards(base)).rejects.toThrow(/Limite de requisições/);
  });

  it("propaga detalhes de erro 400 da API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ details: "Consulta inválida" }, 400)));
    const err = await searchCards(base).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ScryfallError);
    expect((err as ScryfallError).message).toBe("Consulta inválida");
    expect((err as ScryfallError).status).toBe(400);
  });
});
