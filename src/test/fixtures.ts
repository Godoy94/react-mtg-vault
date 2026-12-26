import type { MtgCard } from "../types/mtg";

export const RAW_BOLT = {
  id: "bolt-1",
  name: "Lightning Bolt",
  mana_cost: "{R}",
  cmc: 1,
  type_line: "Instant",
  oracle_text: "Lightning Bolt deals 3 damage to any target.",
  colors: ["R"],
  rarity: "common",
  set_name: "Magic 2011",
  set: "m11",
  artist: "Christopher Moeller",
  image_uris: {
    small: "https://img.test/bolt-small.jpg",
    normal: "https://img.test/bolt-normal.jpg",
    art_crop: "https://img.test/bolt-art.jpg",
  },
  prices: { usd: "1.50", usd_foil: "9.99", eur: "1.20" },
  legalities: { standard: "not_legal", modern: "legal", commander: "legal", legacy: "legal" },
  scryfall_uri: "https://scryfall.com/card/m11/bolt",
};

export const RAW_DRAGON = {
  id: "dragon-1",
  name: "Shivan Dragon",
  mana_cost: "{4}{R}{R}",
  cmc: 6,
  type_line: "Creature — Dragon",
  oracle_text: "Flying",
  power: "5",
  toughness: "5",
  colors: ["R"],
  rarity: "rare",
  set_name: "Magic 2011",
  set: "m11",
  artist: "Donato Giancola",
  image_uris: { small: "https://img.test/shivan-small.jpg", normal: "https://img.test/shivan-normal.jpg" },
  prices: { usd: "0.75", usd_foil: null, eur: null },
  legalities: { modern: "legal", commander: "legal" },
  scryfall_uri: "https://scryfall.com/card/m11/shivan",
};

export const RAW_DFC = {
  id: "dfc-1",
  name: "Delver of Secrets // Insectile Aberration",
  cmc: 1,
  type_line: "Creature — Human Wizard // Creature — Human Insect",
  color_identity: ["U"],
  rarity: "common",
  set_name: "Innistrad",
  set: "isd",
  card_faces: [
    {
      mana_cost: "{U}",
      oracle_text: "At the beginning of your upkeep, look at the top card of your library.",
      image_uris: { small: "https://img.test/delver-small.jpg", normal: "https://img.test/delver-normal.jpg" },
      artist: "Nils Hamm",
    },
    { oracle_text: "Flying", image_uris: { small: "https://img.test/insect-small.jpg" } },
  ],
  prices: { usd: null, usd_foil: "3.00", eur: null },
  legalities: {} as Record<string, string>,
};

export const RAW_SEARCH = {
  object: "list",
  total_cards: 2,
  has_more: false,
  data: [RAW_BOLT, RAW_DRAGON],
};

export function makeCard(overrides: Partial<MtgCard> = {}): MtgCard {
  return {
    id: "c1",
    name: "Carta Teste",
    manaCost: "{2}{G}",
    cmc: 3,
    typeLine: "Creature — Beast",
    oracleText: "",
    colors: ["G"],
    rarity: "uncommon",
    setName: "Teste",
    setCode: "TST",
    artist: "Artista",
    imageSmall: "",
    imageNormal: "",
    imageArt: "",
    prices: { usd: null, usdFoil: null, eur: null },
    legalities: {} as Record<string, string>,
    scryfallUri: "",
    ...overrides,
  };
}
