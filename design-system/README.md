# Design system Bambuí Geo

Template visual extraído do **WebGIS** (`css/style.css`, `js/theme.js`, sprite de ícones do `index.html`) para ser reaplicado nas outras aplicações da Bambuí Bioenergia. Esta pasta é autossuficiente: copie-a para o novo projeto ou aponte para ela.

| Arquivo | O que é |
|---|---|
| `tokens.css` | Todas as variáveis (cores nos dois temas, tipografia, espaçamento, raios, sombras, movimento, estrutura, paleta de gráficos). |
| `components.css` | Componentes base prontos (barra superior, barra lateral, painéis, botões, campos, abas, interruptor, menu, cartões, esqueleto...). Só usa tokens. |
| `theme.js` | Alternância claro/escuro com persistência e modo "reduzir transparência". |
| `icons.svg` | Sprite com os 52 ícones do WebGIS (`ic-*`). |
| `exemplo.html` | Página de referência viva com todos os componentes; abra no navegador e alterne o tema. |

> **Para agentes (Claude etc.) trabalhando em outra aplicação:** leia este README inteiro antes de criar ou mudar UI. Use apenas os tokens de `tokens.css`; não invente cores, raios ou tamanhos de fonte. Reaproveite as classes de `components.css` antes de criar novas. Se precisar de um componente novo, construa-o com os tokens e siga os princípios abaixo.

---

## 1. Identidade em uma frase

**Vidro fosco sobre conteúdo**, inspirado em iOS/macOS e na organização do ArcGIS Map Viewer: barras e painéis translúcidos com desfoque, cantos generosos, tipografia do sistema, filetes finos no lugar de bordas pesadas, verde Bambuí como acento. Escuro por padrão; o claro é um "papel" creme quente, nunca branco puro.

## 2. Princípios

1. **Hierarquia pelo aninhamento, não pela cor.** Painel = `--glass-bg`; cartão dentro do painel = `--glass-bg-strong` (véu); menus e diálogos = `--glass-bg-solid` (mais opacos, pois ficam sobre conteúdo variado).
2. **Contraste AA sempre.** Todo texto passa de 4,5:1 sobre o pior fundo, nos dois temas. Por isso existem `--accent` (fundo) e `--accent-text` (acento como texto), e `--danger` / `--danger-text`.
3. **Acento com parcimônia.** Verde só em: ação principal, item ativo/selecionado, foco, interruptor ligado, badge. O resto é neutro.
4. **Filetes, não bordas.** `0.5px`–`1px` em `--border-hairline`. Sombras só em elementos que flutuam (painéis, menus, janelas).
5. **Tipografia do sistema, escala pequena e densa.** É uma ferramenta de trabalho: corpo de 13 px, rótulos de 11–12 px.
6. **Movimento curto e funcional.** 150 ms (micro) e 250 ms (painéis), curva `--ease`. Respeita `prefers-reduced-motion`.
7. **Desempenho acima do efeito.** O desfoque pode ser desligado (`.sem-blur`); o vidro vira superfície quase sólida.

## 3. Como usar em uma aplicação nova

```html
<!doctype html>
<html lang="pt-BR" data-theme="dark">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" id="meta-theme-color" content="#1c1c1e">
    <script>(function(){var t="dark";try{if(localStorage.getItem("app-theme")==="light"){t="light";}}catch(e){}document.documentElement.setAttribute("data-theme",t);})();</script>
    <link rel="stylesheet" href="design-system/tokens.css">
    <link rel="stylesheet" href="design-system/components.css">
    <link rel="stylesheet" href="css/app.css"> <!-- só o que é específico da aplicação -->
</head>
<body>
    <!-- cole aqui o conteúdo de icons.svg (sprite inline) -->
    ...
    <script src="design-system/theme.js"></script>
</body>
</html>
```

- Troque `"app-theme"` (no `<head>` e em `theme.js`) pelo prefixo da aplicação.
- O CSS da aplicação **só** consome variáveis; nunca escreva `#hex` ou `rgba()` em componente.
- Acento diferente por aplicação (opcional): redefina `--accent`, `--accent-soft`, `--accent-text` e `--accent-contrast` nos dois temas e confira o contraste.

### Layout padrão (aplicação de trabalho)

```
┌──────────────────────── .topbar (48 px, vidro sólido) ────────────────────────┐
│ marca │            menus de módulo (centro)            │ ações (ícones + pílula) │
├──────┬─────────────────────────────────────────────────────────────────────────┤
│.tool-│ ┌ .side-panel (320 px, flutua a 8 px) ┐                                  │
│ bar  │ │ cabeçalho: ícone · kicker/título · ✕ │      área principal              │
│48 px │ │ corpo rolável                        │      (mapa, tabela, conteúdo)    │
│(240  │ └──────────────────────────────────────┘      fundo --color-canvas        │
│ exp.)│                                                                           │
└──────┴─────────────────────────────────────────────────────────────────────────┘
```

Janelas de ajuste (Configurações, Sobre, Propriedades) usam `.side-panel.side-panel-center` sobre `.window-scrim`.

## 4. Tokens

### Cores

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--color-bg` | `#1c1c1e` | `#e9e5de` | Fundo da aplicação; também `theme-color` |
| `--color-canvas` | `#232326` | `#d6d3c8` | Área de trabalho (mapa) |
| `--glass-bg` | `rgba(30,30,33,.66)` | `rgba(247,244,238,.84)` | Painéis flutuantes |
| `--glass-bg-strong` | `rgba(255,255,255,.07)` | `rgba(255,253,249,.55)` | Cartão dentro de painel |
| `--glass-bg-solid` | `rgba(36,36,40,.92)` | `rgba(245,242,236,.95)` | Barras, menus, diálogos |
| `--color-surface-solid` | `rgba(48,48,50,.86)` | `rgba(251,249,245,.86)` | Botões e campos |
| `--text` | `#f5f5f7` | `#2a2622` | Texto principal |
| `--text-muted` | `#a8a8ae` | `#5d574f` | Secundário, ícones em repouso |
| `--text-subtle` | `#8e8e93` | `#655f56` | Rótulos de campo, vazio |
| `--text-label` | `#d1d1d6` | `#3d3832` | Texto de botão |
| `--text-disabled` | `#6c6c72` | `#a8a196` | Desabilitado |
| `--accent` | `#5cb83f` | `#3b7a2c` | Fundo de ação principal, foco, ativo |
| `--accent-contrast` | `#0f1f0a` | `#ffffff` | Texto sobre `--accent` |
| `--accent-soft` | verde 20% | verde 13% | Fundo de item ativo / pílula |
| `--accent-text` | `#7fd063` | `#356a26` | Acento como texto/ícone |
| `--danger` / `--danger-text` | `#e53935` / `#ff6f6b` | `#e53935` / `#b3261e` | Erro, exclusão |
| `--warning` | `#f5a524` | `#f5a524` | Atenção |
| `--info` | `#4ea8ff` | `#4ea8ff` | Informação |
| `--text-action` | `#64b0ff` | `#1d5f99` | Links/ações em texto |
| `--logo-green` / `--logo-red` | `#5bb54f` / `#e8333c` | iguais | Só na marca |

**Gráficos** (`--chart-1…5`, `--chart-muted`, `--chart-single`): terracota, mostarda, sálvia, azul-ardósia, ameixa; cinza quente para "Outros". Ordem fixa, distinguível com daltonismo vermelho-verde. Barras/colunas de série única usam `--chart-single`. Texto dentro das fatias: `--chart-on`.

### Tipografia

Fonte: `--font-sans` (pilha do sistema: SF Pro no Apple, Segoe UI no Windows). Sem webfont.

| Token | Tamanho | Uso |
|---|---|---|
| `--fs-2xs` | 10 px | Atribuição, selos mínimos |
| `--fs-xs` | 11 px | Rótulo em versalete, kicker, badge, título de grupo |
| `--fs-sm` | 12 px | Botões, tabelas, dicas |
| `--fs-md` | 13 px | **Corpo padrão**, menus, campos |
| `--fs-lg` | 15 px | Título de painel, itens de menu de módulo |
| `--fs-xl` | 17 px | Título de janela central |
| `--fs-brand` | 21 px / 800 | Nome da marca |

Pesos: 400, 500 (botões, rótulos), 600 (títulos, ação principal), 700 (badge), 800 (marca). Títulos com `letter-spacing: -0.2px`; rótulos em maiúsculas com `0.04em`. Números alinhados: `font-variant-numeric: tabular-nums`.

### Espaçamento, raios, sombras, movimento

- **Espaço:** `--space-1…12` = 2, 4, 6, 8, 10, 12, 14, 16, 20, 24 px. Use `gap` em flex/grid.
- **Raios:** `--radius-xs` 5 (linha de menu) · `--radius-sm` 8 (botão, campo, menu) · `--radius-md` 14 (cartão, popover) · `--radius-lg` 20 (painel/janela) · `--radius-pill`.
- **Sombras:** `--shadow-sm` (tooltip) · `--shadow-lg` (painel, menu) · `--shadow-dialog` (janela central) · `--shadow-segment` (aba selecionada).
- **Desfoque:** `--glass-blur` = `blur(22px) saturate(160%)`.
- **Movimento:** `--dur-fast` 150 ms, `--dur` 250 ms, `--ease` `cubic-bezier(.25,.8,.25,1)`, `--ease-pop` para popovers.
- **Estrutura:** `--topbar-h` 48, `--toolbar-w` 48/240, `--sidebar-w` 320, `--footer-h` 26.

## 5. Componentes

| Componente | Classes | Notas |
|---|---|---|
| Barra superior | `.topbar`, `.topbar-start`, `.topbar-actions`, `.brand`, `.brand-name`, `.brand-accent`, `.brand-suffix` | Marca: "Web" verde + "GIS" vermelho. Na nova app: `<span class="brand-name">Nome<span class="brand-accent">Sufixo</span></span>` |
| Menus de módulo | `.nav-menu-trigger` (`aria-expanded`) | Texto 14 px; aberto = fundo segmento + texto acento |
| Botão de ícone da barra | `.topbar-icon-button` | 34 px, sem fundo até o hover |
| Ação principal da barra | `.topbar-primary-button` | Pílula `--accent-soft`; vira `--accent` no hover/pressionado |
| Barra lateral | `.toolbar` (`.is-expanded`), `.toolbar-group`, `.toolbar-group-title`, `.toolbar-item`, `.toolbar-label` | Itens 36 px; ativo via `aria-pressed`/`aria-expanded` em `--accent-text` |
| Painel | `.side-panel`, `-header`, `-icon`, `-heading`, `-kicker`, `-title`, `-close`, `-body` | Vidro, raio 20; `data-animated` + `.is-open` para entrar deslizando |
| Janela central | `.side-panel.side-panel-center` + `.window-scrim` | Vidro sólido, título 17 px |
| Botões | `.button`, `.button-primary`, `.button-danger`, `.button-ghost`, `.icon-button` | 32 px de altura; desabilitado = opacidade .45 |
| Campos | `.field`, `.field-label`, `.field-hint`, `.field-error`, `.field-inline`, `.input`, `.select`, `.search-pill` | Rótulo em versalete; foco = borda acento; erro = `.has-error` |
| Abas | `.tabs` + `.tab[aria-selected]` | Fundo sutil, aba ativa "levantada" |
| Segmentado | `.tabs.segmented` + `.tab[role=radio][aria-checked]` | Escolha única (ex.: Escuro/Claro) |
| Interruptor | `input.switch[type=checkbox][role=switch]` | Estilo iOS, verde quando ligado |
| Badge / Em breve / kbd | `.badge`, `.badge-danger`, `.pill-soon`, `kbd` | |
| Cartão | `.card`, `.card-header`, `.card-title`, `.card-subtitle`, `.card-actions` | Dentro de painéis |
| Ajustes | `.settings-row`, `.settings-text`, `.settings-label`, `.settings-hint` | Filete de 0,5 px entre linhas |
| Ficha rótulo/valor | `dl.kv` | Rótulo em `--text-field-label` (verde claro) |
| Menu | `.menu`, `.menu-item` (`.is-disabled`), `.menu-label`, `.menu-shortcut`, `.menu-separator`, `.menu-heading` | Linhas 24 px; seleção em pílula de acento |
| Popover | `.popover-card` | Entra com leve escala |
| Tooltip | `.tooltip` | |
| Carregamento | `.skeleton`, `.skeleton-line`, `.skeleton-block`, `.empty-state`, `.error-state` | Pulsação 1,4 s |
| Ícones | `<svg class="icon"><use href="#ic-…"/></svg>` | 20 px; traço `currentColor` |

### Acessibilidade (obrigatório)

- Todo controle tem foco visível (`:focus-visible` = contorno 2 px `--accent`).
- Botões só com ícone levam `aria-label`; o SVG leva `aria-hidden="true"`.
- Estados por atributo ARIA, não só por classe: `aria-pressed`, `aria-expanded`, `aria-selected`, `aria-checked`.
- Menus: `role="menu"` / `menuitem`; segmentado: `role="radiogroup"` / `radio`; interruptor: `role="switch"`.
- Títulos de grupo da barra lateral recolhida ficam visíveis só para leitor de tela.

### Faça / Não faça

| Faça | Não faça |
|---|---|
| Use `--accent-text` para texto/ícone verde | Usar `--accent` como cor de texto (falha contraste no claro) |
| Aninhe vidro: painel → cartão `--glass-bg-strong` | Pôr sombra e borda forte em todo bloco |
| Filetes `0.5px`/`1px` em `--border-hairline` | Bordas cinza sólidas de 2 px |
| Escuro como padrão; claro creme | Branco puro `#fff` como fundo |
| Teste os dois temas e `.sem-blur` | Depender do desfoque para legibilidade |

## 6. Variante mobile (WebGIS Campo)

O `mobile/mobile.css` usa os mesmos tokens com ajustes para uso em campo: vidro mais opaco (`--glass-bg` .88 no escuro, .92 no claro), mais contraste no claro (sol forte: `--text #1d1a17`, bordas `rgba(80,65,48,.18)`), barra de 50 px, navegação inferior de 62 px, `env(safe-area-inset-*)` e cores de ferramentas sobre o mapa (`--tool-color`, `--track-color`, `--nav-color`). Para apps de celular, parta de `tokens.css` e aplique esses ajustes.

## 7. Origem e manutenção

- Fonte da verdade: este diretório. Ao mudar um token no WebGIS (`css/style.css` seção 0), atualize `tokens.css` aqui.
- No WebGIS os nomes antigos `--color-text-subtle`, `--color-text-label`, `--color-field-label`, `--color-action`, `--color-map-bg` correspondem a `--text-subtle`, `--text-label`, `--text-field-label`, `--text-action`, `--color-canvas` neste template.
