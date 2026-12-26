import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { DECK_STORAGE_KEY } from "./constants";
import { RAW_SEARCH } from "./test/fixtures";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

async function renderLoaded() {
  render(<App />);
  await screen.findByRole("heading", { name: "Lightning Bolt" });
}

describe("App MTG Vault", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse(RAW_SEARCH))));
  });

  it("mostra o estado de carregamento e depois as cartas", async () => {
    render(<App />);
    expect(screen.getByRole("status", { name: "Carregando cartas" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Lightning Bolt" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Shivan Dragon" })).toBeInTheDocument();
    expect(screen.getByText(/Exibindo 2 de 2 cartas/)).toBeInTheDocument();
  });

  it("consulta a Scryfall com o termo padrão dragon", async () => {
    await renderLoaded();
    const url = String(vi.mocked(fetch).mock.calls[0][0]);
    expect(url).toContain("api.scryfall.com/cards/search");
    expect(new URL(url).searchParams.get("q")).toBe("dragon");
  });

  it("adiciona cartas ao deck e persiste no localStorage", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Adicionar Lightning Bolt ao deck" }));
    await user.click(screen.getByRole("button", { name: "Adicionar Lightning Bolt ao deck" }));
    const deck = screen.getByRole("complementary", { name: "Meu deck" });
    expect(within(deck).getByText("2 cartas")).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(DECK_STORAGE_KEY) ?? "[]") as { quantity: number }[];
      expect(saved[0].quantity).toBe(2);
    });
  });

  it("remove cópias do deck pelo painel", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Adicionar Shivan Dragon ao deck" }));
    await user.click(screen.getByRole("button", { name: "Remover uma cópia de Shivan Dragon" }));
    expect(screen.getByText(/Seu deck está vazio/)).toBeInTheDocument();
  });

  it("limpa o deck", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Adicionar Shivan Dragon ao deck" }));
    await user.click(screen.getByRole("button", { name: /Limpar deck/ }));
    expect(screen.getByText(/Seu deck está vazio/)).toBeInTheDocument();
  });

  it("restaura o deck salvo anteriormente", async () => {
    localStorage.setItem(
      DECK_STORAGE_KEY,
      JSON.stringify([
        {
          card: { id: "bolt-1", name: "Lightning Bolt", cmc: 1, colors: ["R"], typeLine: "Instant" },
          quantity: 3,
        },
      ]),
    );
    await renderLoaded();
    const deck = screen.getByRole("complementary", { name: "Meu deck" });
    expect(within(deck).getByText("Lightning Bolt")).toBeInTheDocument();
    expect(within(deck).getByText("3 cartas")).toBeInTheDocument();
  });

  it("aplica filtro de cor na consulta", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Vermelho" }));
    await waitFor(() => {
      const calls = vi.mocked(fetch).mock.calls.map((c) => new URL(String(c[0])).searchParams.get("q"));
      expect(calls).toContain("dragon c<=r");
    });
  });

  it("aplica filtro de raridade", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Raridade"), "mythic");
    await waitFor(() => {
      const calls = vi.mocked(fetch).mock.calls.map((c) => new URL(String(c[0])).searchParams.get("q"));
      expect(calls).toContain("dragon r:mythic");
    });
  });

  it("abre e fecha o modal de detalhes com preços e legalidades", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de Lightning Bolt" }));
    const dialog = screen.getByRole("dialog", { name: "Lightning Bolt" });
    expect(within(dialog).getByText("US$ 1,50")).toBeInTheDocument();
    expect(within(dialog).getByText("Modern")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mostra estado vazio quando a busca não encontra cartas", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse({ object: "error" }, 404))));
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Nenhuma carta encontrada" })).toBeInTheDocument();
  });

  it("mostra erro e permite tentar novamente", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve(jsonResponse({}, 500)))
      .mockImplementation(() => Promise.resolve(jsonResponse(RAW_SEARCH)));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar as cartas");
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByRole("heading", { name: "Lightning Bolt" })).toBeInTheDocument();
  });

  it("usa sugestões de busca", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "t:elf" }));
    await waitFor(() => {
      const calls = vi.mocked(fetch).mock.calls.map((c) => new URL(String(c[0])).searchParams.get("q"));
      expect(calls).toContain("t:elf");
    });
  });
});
