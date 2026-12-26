import { Plus, Info } from "lucide-react";
import type { MtgCard } from "../types/mtg";
import { formatPrice, rarityLabel } from "../utils/format";
import { ManaCost } from "./ManaCost";

interface Props {
  card: MtgCard;
  quantity: number;
  onAdd: (card: MtgCard) => void;
  onOpen: (card: MtgCard) => void;
}

export function CardTile({ card, quantity, onAdd, onOpen }: Props) {
  return (
    <article className={`card-tile rarity-${card.rarity}`}>
      <button type="button" className="card-image-btn" onClick={() => onOpen(card)} aria-label={`Ver detalhes de ${card.name}`}>
        {card.imageSmall ? (
          <img src={card.imageSmall} alt={card.name} loading="lazy" width={146} height={204} />
        ) : (
          <span className="card-image-fallback">{card.name}</span>
        )}
        {quantity > 0 && <span className="qty-badge">×{quantity}</span>}
      </button>
      <div className="card-meta">
        <h3 title={card.name}>{card.name}</h3>
        <div className="card-meta-row">
          <ManaCost cost={card.manaCost} />
          <span className={`rarity-tag rarity-${card.rarity}`}>{rarityLabel(card.rarity)}</span>
        </div>
        <div className="card-meta-row">
          <span className="price">{formatPrice(card.prices.usd ?? card.prices.usdFoil)}</span>
          <div className="card-actions">
            <button type="button" className="icon-btn" onClick={() => onOpen(card)} aria-label={`Detalhes de ${card.name}`}>
              <Info size={16} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn icon-btn-primary" onClick={() => onAdd(card)} aria-label={`Adicionar ${card.name} ao deck`}>
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
