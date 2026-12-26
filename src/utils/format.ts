const RARITY_LABELS: Record<string, string> = {
  common: "Comum",
  uncommon: "Incomum",
  rare: "Rara",
  mythic: "Mítica",
  special: "Especial",
  bonus: "Bônus",
};

const COLOR_LABELS: Record<string, string> = {
  W: "Branco",
  U: "Azul",
  B: "Preto",
  R: "Vermelho",
  G: "Verde",
  C: "Incolor",
};

const LEGALITY_LABELS: Record<string, string> = {
  legal: "Legal",
  not_legal: "Não legal",
  banned: "Banida",
  restricted: "Restrita",
};

export const MAIN_FORMATS = ["standard", "pioneer", "modern", "legacy", "vintage", "commander", "pauper", "brawl"];

export function rarityLabel(rarity: string): string {
  return RARITY_LABELS[rarity] ?? rarity;
}

export function colorLabel(color: string): string {
  return COLOR_LABELS[color] ?? color;
}

export function legalityLabel(status: string): string {
  return LEGALITY_LABELS[status] ?? status;
}

export function formatLabel(format: string): string {
  return format.charAt(0).toUpperCase() + format.slice(1);
}

export function formatPrice(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return `US$ ${num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("pt-BR");
}

/** Converte "{2}{U}{U}" em ["2", "U", "U"]. */
export function parseManaCost(cost: string): string[] {
  const matches = cost.match(/\{([^}]+)\}/g) ?? [];
  return matches.map((m) => m.slice(1, -1));
}
