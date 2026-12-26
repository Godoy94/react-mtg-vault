import { describe, expect, it } from "vitest";
import {
  addToDeck,
  colorDistribution,
  countDeckCards,
  deckToText,
  isDeckEntryArray,
  manaCurve,
  quantityOf,
  removeAllCopies,
  removeFromDeck,
} from "./deck";
import { makeCard } from "../test/fixtures";

const bolt = makeCard({ id: "bolt", name: "Lightning Bolt", cmc: 1, colors: ["R"], typeLine: "Instant" });
const forest = makeCard({ id: "forest", name: "Forest", cmc: 0, colors: [], typeLine: "Basic Land — Forest" });
const wurm = makeCard({ id: "wurm", name: "Wurm", cmc: 7, colors: ["G"] });

describe("deck", () => {
  it("adiciona uma carta nova com quantidade 1", () => {
    const deck = addToDeck([], bolt);
    expect(deck).toEqual([{ card: bolt, quantity: 1 }]);
  });

  it("incrementa cópias até o limite de 4", () => {
    let deck = addToDeck([], bolt);
    for (let i = 0; i < 5; i++) deck = addToDeck(deck, bolt);
    expect(quantityOf(deck, "bolt")).toBe(4);
  });

  it("permite mais de 4 terrenos básicos", () => {
    let deck = addToDeck([], forest);
    for (let i = 0; i < 6; i++) deck = addToDeck(deck, forest);
    expect(quantityOf(deck, "forest")).toBe(7);
  });

  it("remove uma cópia e descarta a entrada ao chegar a zero", () => {
    let deck = addToDeck(addToDeck([], bolt), bolt);
    deck = removeFromDeck(deck, "bolt");
    expect(quantityOf(deck, "bolt")).toBe(1);
    deck = removeFromDeck(deck, "bolt");
    expect(deck).toHaveLength(0);
  });

  it("remove todas as cópias de uma carta", () => {
    const deck = removeAllCopies(addToDeck(addToDeck([], bolt), wurm), "bolt");
    expect(deck.map((e) => e.card.id)).toEqual(["wurm"]);
  });

  it("conta o total de cartas somando quantidades", () => {
    const deck = [
      { card: bolt, quantity: 3 },
      { card: wurm, quantity: 2 },
    ];
    expect(countDeckCards(deck)).toBe(5);
  });

  it("calcula a curva de mana agrupando 6+ e ignorando terrenos", () => {
    const curve = manaCurve([
      { card: bolt, quantity: 3 },
      { card: wurm, quantity: 2 },
      { card: forest, quantity: 10 },
    ]);
    expect(curve.map((b) => b.label)).toEqual(["0", "1", "2", "3", "4", "5", "6+"]);
    expect(curve[1].count).toBe(3);
    expect(curve[6].count).toBe(2);
    expect(curve[0].count).toBe(0);
  });

  it("calcula a distribuição de cores contando incolores", () => {
    const dist = colorDistribution([
      { card: bolt, quantity: 2 },
      { card: forest, quantity: 4 },
    ]);
    expect(dist.R).toBe(2);
    expect(dist.C).toBe(4);
  });

  it("exporta o deck como lista de texto", () => {
    expect(deckToText([{ card: bolt, quantity: 4 }])).toBe("4 Lightning Bolt");
  });

  it("valida dados persistidos do deck", () => {
    expect(isDeckEntryArray([{ card: bolt, quantity: 1 }])).toBe(true);
    expect(isDeckEntryArray([{ quantity: 1 }])).toBe(false);
    expect(isDeckEntryArray("deck")).toBe(false);
  });
});
