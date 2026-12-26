import { useMemo, useState } from "react";
import { DECK_STORAGE_KEY, DEFAULT_FILTERS } from "./constants";
import { Sparkles } from "lucide-react";
import { CardDetailModal } from "./components/CardDetailModal";
import { CardTile } from "./components/CardTile";
import { DeckPanel } from "./components/DeckPanel";
import { SearchFilters } from "./components/SearchFilters";
import { EmptyState, ErrorState, LoadingGrid } from "./components/StatusViews";
import { useCardSearch } from "./hooks/useCardSearch";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { DeckEntry, MtgCard, SearchFilters as Filters } from "./types/mtg";
import { addToDeck, countDeckCards, isDeckEntryArray, quantityOf, removeAllCopies, removeFromDeck } from "./utils/deck";
import { formatNumber } from "./utils/format";



const SUGGESTIONS = ["dragon", "lightning bolt", "t:planeswalker", "t:elf", "sol ring"];

export function App() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const debouncedText = useDebouncedValue(filters.text, 450);
  const effectiveFilters = useMemo(() => ({ ...filters, text: debouncedText }), [filters, debouncedText]);
  const { status, result, error, retry } = useCardSearch(effectiveFilters);
  const [deck, setDeck] = useLocalStorage<DeckEntry[]>(DECK_STORAGE_KEY, [], isDeckEntryArray);
  const [selected, setSelected] = useState<MtgCard | null>(null);

  const resetFilters = () => setFilters({ ...DEFAULT_FILTERS, text: "" });
  const add = (card: MtgCard) => setDeck((d) => addToDeck(d, card));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Sparkles size={22} />
          </span>
          <div>
            <h1>MTG Vault</h1>
            <p>Explorador de cartas e montador de decks de Magic: The Gathering</p>
          </div>
        </div>
        <div className="topbar-stats">
          <span>
            Deck: <strong>{countDeckCards(deck)}</strong>
          </span>
          <a href="https://scryfall.com" target="_blank" rel="noreferrer">
            Dados: Scryfall
          </a>
        </div>
      </header>

      <SearchFilters filters={filters} onChange={setFilters} onReset={resetFilters} />

      <div className="suggestions" aria-label="Sugestões de busca">
        <span>Sugestões:</span>
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="suggestion" onClick={() => setFilters((f) => ({ ...f, text: s }))}>
            {s}
          </button>
        ))}
      </div>

      <main className="layout">
        <section className="results" aria-labelledby="results-title">
          <div className="results-header">
            <h2 id="results-title">Resultados</h2>
            {status === "success" && result.cards.length > 0 && (
              <span>
                Exibindo {result.cards.length} de {formatNumber(result.totalCards)} cartas
              </span>
            )}
          </div>

          {status === "loading" && <LoadingGrid />}
          {status === "error" && <ErrorState message={error} onRetry={retry} />}
          {status === "success" && result.cards.length === 0 && <EmptyState onReset={resetFilters} />}
          {status === "success" && result.cards.length > 0 && (
            <div className="card-grid">
              {result.cards.map((card) => (
                <CardTile
                  key={card.id}
                  card={card}
                  quantity={quantityOf(deck, card.id)}
                  onAdd={add}
                  onOpen={setSelected}
                />
              ))}
            </div>
          )}
        </section>

        <DeckPanel
          deck={deck}
          onAdd={add}
          onRemove={(id) => setDeck((d) => removeFromDeck(d, id))}
          onRemoveAll={(id) => setDeck((d) => removeAllCopies(d, id))}
          onClear={() => setDeck([])}
        />
      </main>

      <footer className="footer">
        <p>
          Dados e imagens fornecidos pela{" "}
          <a href="https://scryfall.com/docs/api" target="_blank" rel="noreferrer">
            API pública da Scryfall
          </a>
          . Magic: The Gathering é marca registrada da Wizards of the Coast. Projeto de portfólio sem fins comerciais.
        </p>
      </footer>

      {selected && (
        <CardDetailModal
          card={selected}
          quantity={quantityOf(deck, selected.id)}
          onAdd={add}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
