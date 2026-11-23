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
| `.bar`, `.seg`, `.seg-fill` | Barra de status: 10 segmentos de vidro, um por 10% (ver abaixo). |
| `.ruler` | Controle deslizante nativo com `accent-color` (só no editor manual). |
| `.btn`, `.btn.primary`, `.btn.block`, `.btn.small` | Botões em pílula; um só primário por cartão. |
| `.meta`, `.help`, `.muted` | Texto secundário. |
| `.banner.error`, `.banner.warn` | Problema ou aviso dentro do cartão, com botão de ação opcional. |
| `.reader` (`<details>`) | Seções recolhíveis abaixo do cartão (aqui: Diagnostics, Activity, Settings). |
| `.text-input` | Campos e `<select>` em pílula. |

- Botão desabilitado: contorno tracejado discreto, ainda legível (um botão coral desbotado parece quebrado).
- Alvos de toque com pelo menos **44 px** (38 px nos botões `.small`).

## Barra de status

- **10 segmentos**, cada um vale uma dezena da porcentagem. Os segmentos cheios acendem inteiros; o seguinte enche
  em parte pelo resto (74% = 7 cheios + 40% do oitavo). O número exato fica ao lado do nome.
- Vidro líquido: a barra é um trilho de vidro (`--field`, borda `--glass-border`, sombra interna em `--line`); cada
  segmento é uma cápsula. Vazio, é um poço com `--line-soft`; aceso, é "líquido" em degradê
  `--accent` → `--accent-hover` → `--accent-deep`. Os dois têm o mesmo reflexo claro no topo (`--glass-border`), então
  a barra se lê como uma peça só. As pontas da barra são arredondadas como pílula.
- Só tokens do tema: a barra muda de cor junto com o tema (coral no *Warm*, verde no *Sage*).
- Acessível como `role="meter"` com `aria-valuenow` e `aria-valuetext`.
- **Sub-barras:** uma métrica pode abrir em outras ligadas a ela. A linha inteira é um botão (`.fact-main`, `aria-expanded`) com uma seta que gira; as sub-barras (`.subs`, `.sub-row`, `.bar-sub`) ficam no mesmo cartão, recuadas sob o texto, com ícone e barra menores. Hoje: Energia → Saciedade (chapéu de chef), Hidratação (copo), Sono/Rest (lua, a mesma do Clotheskin), Saúde (coração com pulso) e Higiene (gota com brilho); Social → Proximidade (dois corações), Bateria social (bateria), Amigos (grupo) e Sentir-se ouvido (balão com coração); Romance (coração com flecha; só com a relação *Partner*) → Carinho (mão com coração), Atração (chama) e Segurança (escudo com coração). Qualquer barra abre do mesmo jeito: basta o botão `.fact-main` com `aria-controls` apontando para o seu `.subs`. Limite sugerido: 5 ou 6 sub-barras, para o grupo aberto caber bem na moldura.
- **Barra opcional:** uma barra principal pode depender de uma escolha em Settings (o Romance, com a relação *Partner*). Escondida, ela some da tela e do editor, mas os valores continuam gravados.
- **Ícone que mostra o valor:** o copo da Hidratação tem a água no nível do valor e esvazia quando ele cai; a bateria da Bateria social descarrega do mesmo jeito (`LIVE_ICONS` em `app.js`). Ícones dinâmicos seguem o mesmo traço do conjunto; a água é `currentColor` com 35% de opacidade.
- O status é **só leitura** na tela principal. Editar à mão é uma opção em Settings, num cartão separado.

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
