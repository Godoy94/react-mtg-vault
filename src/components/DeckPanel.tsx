import { useState } from "react";
import { Minus, Plus, Trash2, Copy, Check, Layers } from "lucide-react";
import type { DeckEntry, MtgCard } from "../types/mtg";
import { colorDistribution, countDeckCards, deckToText, manaCurve } from "../utils/deck";
import { colorLabel } from "../utils/format";

interface Props {
  deck: DeckEntry[];
  onAdd: (card: MtgCard) => void;
  onRemove: (cardId: string) => void;
  onRemoveAll: (cardId: string) => void;
  onClear: () => void;
}

export function DeckPanel({ deck, onAdd, onRemove, onRemoveAll, onClear }: Props) {
  const [copied, setCopied] = useState(false);
  const total = countDeckCards(deck);
  const curve = manaCurve(deck);
  const maxCurve = Math.max(1, ...curve.map((b) => b.count));
  const colors = colorDistribution(deck);
  const colorTotal = Math.max(1, Object.values(colors).reduce((a, b) => a + b, 0));

  const copyDeck = async () => {
    try {
      await navigator.clipboard.writeText(deckToText(deck));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside className="deck-panel" aria-labelledby="deck-title">
      <header className="deck-header">
        <h2 id="deck-title">
          <Layers size={18} aria-hidden="true" /> Meu deck
        </h2>
        <span className="deck-count" aria-live="polite">
          {total} {total === 1 ? "carta" : "cartas"}
        </span>
      </header>

      {deck.length === 0 ? (
        <p className="deck-empty">Seu deck está vazio. Use o botão “+” nas cartas para adicioná-las. O deck fica salvo neste navegador.</p>
      ) : (
        <>
          <ul className="deck-list">
            {deck.map(({ card, quantity }) => (
              <li key={card.id}>
                <span className="deck-qty">{quantity}</span>
                <span className="deck-name" title={card.name}>
                  {card.name}
                </span>
                <span className="deck-controls">
                  <button type="button" className="icon-btn" onClick={() => onRemove(card.id)} aria-label={`Remover uma cópia de ${card.name}`}>
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <button type="button" className="icon-btn" onClick={() => onAdd(card)} aria-label={`Adicionar uma cópia de ${card.name}`}>
                    <Plus size={14} aria-hidden="true" />
                  </button>
                  <button type="button" className="icon-btn icon-btn-danger" onClick={() => onRemoveAll(card.id)} aria-label={`Remover ${card.name} do deck`}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </span>
              </li>
            ))}
          </ul>

          <h3 className="section-title">Curva de mana</h3>
          <div className="curve" role="img" aria-label={`Curva de mana: ${curve.map((b) => `${b.label}: ${b.count}`).join(", ")}`}>
            {curve.map((b) => (
              <div key={b.label} className="curve-col">
                <span className="curve-count">{b.count || ""}</span>
                <div className="curve-bar" style={{ height: `${(b.count / maxCurve) * 100}%` }} />
                <span className="curve-label">{b.label}</span>
              </div>
            ))}
          </div>

          <h3 className="section-title">Distribuição de cores</h3>
          <div className="color-dist">
            {Object.entries(colors)
              .filter(([, n]) => n > 0)
              .map(([c, n]) => (
                <div key={c} className="color-dist-row">
                  <span className={`mana-pip mana-${c.toLowerCase()}`} title={colorLabel(c)}>
                    {c}
                  </span>
                  <div className="color-dist-track">
                    <div className={`color-dist-fill fill-${c.toLowerCase()}`} style={{ width: `${(n / colorTotal) * 100}%` }} />
                  </div>
                  <span>{n}</span>
                </div>
              ))}
          </div>

          <div className="deck-actions">
            <button type="button" className="btn btn-ghost" onClick={copyDeck}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copiado!" : "Copiar lista"}
            </button>
            <button type="button" className="btn btn-danger" onClick={onClear}>
              <Trash2 size={16} aria-hidden="true" /> Limpar deck
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
