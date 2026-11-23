# Regras de UI

O Status Bar usa a mesma UI do [Clotheskin](https://github.com/Varg67/Clotheskin) para que os apps tenham a mesma
cara dentro do Kindroid. Estas regras vêm de lá (`screen/theme.css`, `screen/styles.css` e as decisões em
`docs/plano-de-refatoracao.md`).

## A moldura

- A tela roda na moldura travada do Kindroid, com cerca de **390 pt** de largura, em desktop e celular, inclusive
  **Safari 14.1**. Por isso: **uma coluna** (`.panel`, até 480 px), nada de `<dialog>`, nada de `color-mix()`, e um
  fallback para cada recurso novo (`backdrop-filter`, `:focus-visible`, `100dvh`).
- O Kindroid já mostra o nome do app: o título (`.app-head`) fica só para leitores de tela.
- Dados salvos entram na tela como **texto**, nunca como HTML. O único `innerHTML` é o dos ícones, que são nossos.
- A moldura pode não ter armazenamento: todo acesso ao `localStorage` fica num `try/catch` e o app continua
  funcionando sem ele.

## Cores e forma

- **Cores, raios e sombras só existem em `src/screen/theme.css`.** Componentes nunca usam cor crua.
- `theme.css` é uma **cópia idêntica** do `screen/theme.css` do Clotheskin (só o comentário do topo muda). Para mudar
  um token, mude no Clotheskin primeiro e copie para cá.
- Temas: *Warm* (padrão, amostrado da tela de login do Kindroid UI v2: claro, quente, vidro, acento coral) e
  *Sage green* (`[data-theme="sage"]`). Um tema novo é só um bloco que sobrescreve as variáveis.
- Superfícies de vidro: só as de nível mais alto (`.card`, `.reader`) desfocam o fundo; os controles por cima usam a
  mesma tinta (`--glass`). Sem `backdrop-filter`, tudo cai para `--glass-solid`.

## Componentes (mesmas classes do Clotheskin)

| Classe | Uso |
| --- | --- |
| `.card`, `.card-top`, `.who-row`, `.avatar`, `.name`, `.tag` | O cartão principal com o perfil. |
| `.section-title` | Título de seção em maiúsculas, discreto. |
| `.fact`, `.row-icon`, `.row-label` | Uma linha do cartão: ícone redondo, rótulo e conteúdo (aqui, cada métrica). |
| `.ruler` | Controle deslizante nativo com `accent-color`. |
| `.btn`, `.btn.primary`, `.btn.block`, `.btn.small` | Botões em pílula; um só primário por cartão. |
| `.meta`, `.help`, `.muted` | Texto secundário. |
| `.banner.error`, `.banner.warn` | Problema ou aviso dentro do cartão, com botão de ação opcional. |
| `.reader` (`<details>`) | Seções recolhíveis abaixo do cartão (aqui: Diagnostics, Activity, Settings). |
| `.text-input` | Campos e `<select>` em pílula. |

- Botão desabilitado: contorno tracejado discreto, ainda legível (um botão coral desbotado parece quebrado).
- Alvos de toque com pelo menos **44 px** (38 px nos botões `.small`).

## Ícones

Conjunto próprio, no mesmo estilo do Clotheskin: SVG 24×24, só traço (`stroke-width` 1.7, pontas redondas), cor
herdada por `currentColor` (por padrão `--accent`). Nada de emoji nem fontes de ícones.

## Acessibilidade

- Foco visível: contorno de 3 px em `--focus`.
- Mensagens passageiras vão para uma região `aria-live` escondida (anúncio), não para *toasts*; erros também
  aparecem num `.banner` no cartão.
- `prefers-reduced-motion` desliga transições e animações.
- Texto secundário (`--muted`) com contraste de 4,5:1 ou mais sobre o fundo.

## Idioma

Como no Clotheskin: textos da tela e código em inglês; documentos para a pessoa (`docs/`, README deste repositório)
em português.
