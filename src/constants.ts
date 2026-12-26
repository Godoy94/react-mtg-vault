import type { SearchFilters } from "./types/mtg";

export const DECK_STORAGE_KEY = "mtg-vault:deck";

export const DEFAULT_FILTERS: SearchFilters = {
  text: "dragon",
  colors: [],
  colorless: false,
  rarity: "",
  manaOp: "<=",
  manaValue: null,
};
