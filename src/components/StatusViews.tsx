import { AlertTriangle, SearchX, RefreshCw } from "lucide-react";

export function LoadingGrid() {
  return (
    <div className="card-grid" role="status" aria-live="polite" aria-label="Carregando cartas">
      <span className="sr-only">Carregando cartas…</span>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="card-tile skeleton" aria-hidden="true">
          <div className="skeleton-img" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={36} aria-hidden="true" />
      <h2>Não foi possível carregar as cartas</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="state-box" role="status">
      <SearchX size={36} aria-hidden="true" />
      <h2>Nenhuma carta encontrada</h2>
      <p>Tente outro nome ou afrouxe os filtros de cor, raridade e valor de mana.</p>
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Limpar filtros
      </button>
    </div>
  );
}
