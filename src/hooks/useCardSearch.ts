import { useCallback, useEffect, useState } from "react";
import { searchCards } from "../services/scryfallApi";
import type { SearchFilters, SearchResult } from "../types/mtg";

type Status = "loading" | "success" | "error";

interface State {
  status: Status;
  result: SearchResult;
  error: string;
}

const EMPTY: SearchResult = { cards: [], totalCards: 0, hasMore: false };

export function useCardSearch(filters: SearchFilters) {
  const [state, setState] = useState<State>({ status: "loading", result: EMPTY, error: "" });
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(filters);

  useEffect(() => {
    const controller = new AbortController();
    const parsed = JSON.parse(key) as SearchFilters;
    // pequeno atraso para respeitar o limite de requisições da Scryfall (~10 req/s)
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, status: "loading", error: "" }));
      searchCards(parsed, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setState({ status: "success", result, error: "" });
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          const message = err instanceof Error ? err.message : "Erro inesperado ao consultar a Scryfall.";
          setState({ status: "error", result: EMPTY, error: message });
        });
    }, 120);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  return { ...state, retry };
}
