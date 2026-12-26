import { useEffect, useRef } from "react";
import { X, Plus, ExternalLink } from "lucide-react";
import type { MtgCard } from "../types/mtg";
import { MAIN_FORMATS, formatLabel, formatPrice, legalityLabel, rarityLabel } from "../utils/format";
import { ManaCost } from "./ManaCost";

interface Props {
  card: MtgCard;
  quantity: number;
  onAdd: (card: MtgCard) => void;
  onClose: () => void;
}

export function CardDetailModal({ card, quantity, onAdd, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const formats = MAIN_FORMATS.filter((f) => f in card.legalities);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Fechar detalhes">
          <X size={20} aria-hidden="true" />
        </button>
        <div className="modal-grid">
          <div className="modal-art">
            {card.imageNormal ? <img src={card.imageNormal} alt={`Carta ${card.name}`} /> : null}
          </div>
          <div className="modal-body">
            <div className="modal-title-row">
              <h2 id="card-detail-title">{card.name}</h2>
              <ManaCost cost={card.manaCost} />
            </div>
            <p className="type-line">{card.typeLine}</p>
            {card.oracleText && <p className="oracle-text">{card.oracleText}</p>}
            {card.power && card.toughness && (
              <p className="pt">
                Poder/Resistência: <strong>{card.power}/{card.toughness}</strong>
              </p>
            )}
            <dl className="meta-list">
              <div>
                <dt>Raridade</dt>
                <dd>{rarityLabel(card.rarity)}</dd>
              </div>
              <div>
                <dt>Coleção</dt>
                <dd>
                  {card.setName} {card.setCode && <small>({card.setCode})</small>}
                </dd>
              </div>
              <div>
                <dt>Artista</dt>
                <dd>{card.artist || "—"}</dd>
              </div>
              <div>
                <dt>Valor de mana</dt>
                <dd>{card.cmc}</dd>
              </div>
            </dl>

            <h3 className="section-title">Preços</h3>
            <div className="price-row">
              <span>Normal: <strong>{formatPrice(card.prices.usd)}</strong></span>
              <span>Foil: <strong>{formatPrice(card.prices.usdFoil)}</strong></span>
              <span>EUR: <strong>{card.prices.eur ? `€ ${card.prices.eur.replace(".", ",")}` : "—"}</strong></span>
            </div>

            {formats.length > 0 && (
              <>
                <h3 className="section-title">Legalidades</h3>
                <ul className="legality-list">
                  {formats.map((f) => (
                    <li key={f} className={`legality legality-${card.legalities[f]}`}>
                      <span>{formatLabel(f)}</span>
                      <strong>{legalityLabel(card.legalities[f])}</strong>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => onAdd(card)}>
                <Plus size={16} aria-hidden="true" /> Adicionar ao deck{quantity > 0 ? ` (${quantity} no deck)` : ""}
              </button>
              {card.scryfallUri && (
                <a className="btn btn-ghost" href={card.scryfallUri} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} aria-hidden="true" /> Ver na Scryfall
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
