import { Search, RotateCcw } from "lucide-react";
import type { ColorCode, ManaOp, Rarity, SearchFilters as Filters } from "../types/mtg";
import { colorLabel } from "../utils/format";

const COLORS: ColorCode[] = ["W", "U", "B", "R", "G"];
const RARITIES: { value: Rarity; label: string }[] = [
  { value: "common", label: "Comum" },
  { value: "uncommon", label: "Incomum" },
  { value: "rare", label: "Rara" },
  { value: "mythic", label: "Mítica" },
];

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  onReset: () => void;
}

export function SearchFilters({ filters, onChange, onReset }: Props) {
  const toggleColor = (color: ColorCode) => {
    const has = filters.colors.includes(color);
    onChange({
      ...filters,
      colorless: false,
      colors: has ? filters.colors.filter((c) => c !== color) : [...filters.colors, color],
    });
  };

  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()} aria-label="Filtros de busca">
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Buscar carta por nome ou texto</span>
        <input
          type="search"
          placeholder="Buscar por nome, tipo ou texto (em inglês, ex.: dragon, lightning bolt)"
          value={filters.text}
          onChange={(e) => onChange({ ...filters, text: e.target.value })}
        />
      </label>

      <fieldset className="filter-group">
        <legend>Cores</legend>
        <div className="chip-row">
          {COLORS.map((c) => {
            const active = !filters.colorless && filters.colors.includes(c);
            return (
              <button
                key={c}
                type="button"
                className={`color-chip color-${c.toLowerCase()} ${active ? "is-active" : ""}`}
                aria-pressed={active}
                onClick={() => toggleColor(c)}
                title={colorLabel(c)}
              >
                <span aria-hidden="true">{c}</span>
                <span className="sr-only">{colorLabel(c)}</span>
              </button>
            );
          })}
          <button
            type="button"
            className={`color-chip color-c ${filters.colorless ? "is-active" : ""}`}
            aria-pressed={filters.colorless}
            onClick={() => onChange({ ...filters, colorless: !filters.colorless, colors: [] })}
            title="Incolor"
          >
            <span aria-hidden="true">C</span>
            <span className="sr-only">Incolor</span>
          </button>
        </div>
      </fieldset>

      <label className="filter-group">
        <span className="legend">Raridade</span>
        <select
          value={filters.rarity}
          onChange={(e) => onChange({ ...filters, rarity: e.target.value as Rarity | "" })}
        >
          <option value="">Todas</option>
          {RARITIES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>

      <div className="filter-group">
        <span className="legend" id="mana-label">
          Valor de mana
        </span>
        <div className="mana-filter" role="group" aria-labelledby="mana-label">
          <select
            aria-label="Operador do valor de mana"
            value={filters.manaOp}
            onChange={(e) => onChange({ ...filters, manaOp: e.target.value as ManaOp })}
          >
            <option value="=">=</option>
            <option value="<=">≤</option>
            <option value=">=">≥</option>
          </select>
          <input
            type="number"
            min={0}
            max={16}
            aria-label="Valor de mana"
            placeholder="—"
            value={filters.manaValue ?? ""}
            onChange={(e) =>
              onChange({
                ...filters,
                manaValue: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
              })
            }
          />
        </div>
      </div>

      <button type="button" className="btn btn-ghost" onClick={onReset}>
        <RotateCcw size={16} aria-hidden="true" /> Limpar filtros
      </button>
    </form>
  );
}
