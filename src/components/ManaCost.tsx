import { parseManaCost } from "../utils/format";

const SYMBOL_CLASS: Record<string, string> = {
  W: "mana-w",
  U: "mana-u",
  B: "mana-b",
  R: "mana-r",
  G: "mana-g",
};

export function ManaCost({ cost }: { cost: string }) {
  const symbols = parseManaCost(cost);
  if (symbols.length === 0) return null;
  return (
    <span className="mana-cost" aria-label={`Custo de mana: ${symbols.join(", ")}`}>
      {symbols.map((s, i) => (
        <span key={`${s}-${i}`} className={`mana-pip ${SYMBOL_CLASS[s] ?? "mana-generic"}`} aria-hidden="true">
          {s}
        </span>
      ))}
    </span>
  );
}
