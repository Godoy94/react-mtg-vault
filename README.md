# MTG Vault

Explorador de cartas e montador de decks de **Magic: The Gathering** desenvolvido em **React 19.3.1** e **TypeScript**, consumindo em tempo real a **API pública Scryfall** — sem necessidade de chave de API ou credenciais.

![Captura de tela do MTG Vault](docs/screenshot.png)

## Funcionalidades

- **Busca com debounce**: pesquisa cartas por nome, tipo ou texto usando a sintaxe da Scryfall (ex.: `dragon`, `t:planeswalker`), com sugestões rápidas.
- **Filtros combináveis**: cores (branco, azul, preto, vermelho, verde e incolor), raridade (comum, incomum, rara, mítica) e valor de mana (`=`, `≤`, `≥`).
- **Grade de cartas** com imagem, custo de mana em símbolos, raridade e preço em dólar.
- **Modal de detalhes**: arte em alta resolução, texto de regras, poder/resistência, coleção, artista, preços (normal, foil e euro), legalidades por formato e link para a Scryfall.
- **Montador de deck**: adicione e remova cópias (limite de 4, exceto terrenos básicos), veja a **curva de mana** e a **distribuição de cores**, copie a lista do deck e limpe tudo. O deck fica salvo no `localStorage`.
- **Estados completos**: carregamento com skeletons, erro com botão de nova tentativa (incluindo limite de requisições) e estado vazio quando a busca não encontra cartas.

## API Pública Consumida

- **Scryfall API (sem chave)**:
  - Busca: `https://api.scryfall.com/cards/search?q={consulta}&unique=cards&order=edhrec`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest 5** + **Testing Library** + **jsdom** (41 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # SearchFilters, CardTile, CardDetailModal, DeckPanel, ManaCost e estados
├── hooks/           # useCardSearch, useDebouncedValue e useLocalStorage
├── services/        # Cliente HTTP da API Scryfall e montagem da consulta
├── types/           # Tipagens de cartas, filtros e deck
├── utils/           # Regras do deck (curva de mana, cores) e formatação pt-BR
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados e imagens fornecidos pela [Scryfall](https://scryfall.com). Magic: The Gathering é marca registrada da Wizards of the Coast.
