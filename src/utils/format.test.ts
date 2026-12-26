import { describe, expect, it } from "vitest";
import { formatPrice, legalityLabel, parseManaCost, rarityLabel } from "./format";

describe("format", () => {
  it("formata preços em dólar no padrão pt-BR", () => {
    expect(formatPrice("1.5")).toBe("US$ 1,50");
    expect(formatPrice("1234.5")).toBe("US$ 1.234,50");
  });

  it("mostra travessão quando não há preço", () => {
    expect(formatPrice(null)).toBe("—");
    expect(formatPrice("abc")).toBe("—");
  });

  it("traduz raridades e legalidades", () => {
    expect(rarityLabel("mythic")).toBe("Mítica");
    expect(legalityLabel("banned")).toBe("Banida");
    expect(rarityLabel("outra")).toBe("outra");
  });

  it("separa símbolos de mana", () => {
    expect(parseManaCost("{2}{U}{U}")).toEqual(["2", "U", "U"]);
    expect(parseManaCost("")).toEqual([]);
  });
});
