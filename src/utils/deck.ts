import type { DeckEntry, MtgCard } from "../types/mtg";

export const MAX_COPIES = 4;

export function isBasicLand(card: MtgCard): boolean {
  return /terreno b[aá]sico|basic land/i.test(card.typeLine);
}

export function maxCopiesFor(card: MtgCard): number {
  return isBasicLand(card) ? Number.POSITIVE_INFINITY : MAX_COPIES;
}

export function addToDeck(deck: DeckEntry[], card: MtgCard): DeckEntry[] {
  const existing = deck.find((e) => e.card.id === card.id);
  if (!existing) return [...deck, { card, quantity: 1 }];
  if (existing.quantity >= maxCopiesFor(card)) return deck;
  return deck.map((e) => (e.card.id === card.id ? { ...e, quantity: e.quantity + 1 } : e));
}

export function removeFromDeck(deck: DeckEntry[], cardId: string): DeckEntry[] {
  return deck
    .map((e) => (e.card.id === cardId ? { ...e, quantity: e.quantity - 1 } : e))
    .filter((e) => e.quantity > 0);
}

export function removeAllCopies(deck: DeckEntry[], cardId: string): DeckEntry[] {
  return deck.filter((e) => e.card.id !== cardId);
}

export function countDeckCards(deck: DeckEntry[]): number {
  return deck.reduce((sum, e) => sum + e.quantity, 0);
}

export function quantityOf(deck: DeckEntry[], cardId: string): number {
  return deck.find((e) => e.card.id === cardId)?.quantity ?? 0;
}

export interface CurveBucket {
  label: string;
  count: number;
}

export function manaCurve(deck: DeckEntry[]): CurveBucket[] {
  const buckets = [0, 0, 0, 0, 0, 0, 0];
  for (const entry of deck) {
    if (/terrain|terreno|land/i.test(entry.card.typeLine)) continue;
    const idx = Math.min(6, Math.max(0, Math.floor(entry.card.cmc)));
    buckets[idx] += entry.quantity;
  }
  return buckets.map((count, i) => ({ label: i === 6 ? "6+" : String(i), count }));
}

export function colorDistribution(deck: DeckEntry[]): Record<string, number> {
  const dist: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
  for (const entry of deck) {
    if (entry.card.colors.length === 0) {
      dist.C += entry.quantity;
    } else {
      for (const c of entry.card.colors) {
        if (c in dist) dist[c] += entry.quantity;
      }
    }
  }
  return dist;
}

export function deckToText(deck: DeckEntry[]): string {
  return deck.map((e) => `${e.quantity} ${e.card.name}`).join("\n");
}

export function isDeckEntryArray(value: unknown): value is DeckEntry[] {
  return (
    Array.isArray(value) &&
    value.every(
      (e) =>
        e &&
        typeof e === "object" &&
        typeof (e as DeckEntry).quantity === "number" &&
        typeof (e as DeckEntry).card?.id === "string",
    )
  );
}
