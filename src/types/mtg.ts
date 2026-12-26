export type ColorCode = "W" | "U" | "B" | "R" | "G";
export type Rarity = "common" | "uncommon" | "rare" | "mythic";
export type ManaOp = "=" | "<=" | ">=";

export interface SearchFilters {
  text: string;
  colors: ColorCode[];
  colorless: boolean;
  rarity: Rarity | "";
  manaOp: ManaOp;
  manaValue: number | null;
}

export interface CardPrices {
  usd: string | null;
  usdFoil: string | null;
  eur: string | null;
}

export interface MtgCard {
  id: string;
  name: string;
  manaCost: string;
  cmc: number;
  typeLine: string;
  oracleText: string;
  power?: string;
  toughness?: string;
  colors: string[];
  rarity: string;
  setName: string;
  setCode: string;
  artist: string;
  imageSmall: string;
  imageNormal: string;
  imageArt: string;
  prices: CardPrices;
  legalities: Record<string, string>;
  scryfallUri: string;
}

export interface SearchResult {
  cards: MtgCard[];
  totalCards: number;
  hasMore: boolean;
}

export interface DeckEntry {
  card: MtgCard;
  quantity: number;
}
