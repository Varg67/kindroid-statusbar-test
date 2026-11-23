# Arquitetura

Este documento descreve o funcionamento interno do painel **Status Bar** (v0.2.0).

## Visão geral

O painel fica em `src/screen/`, no mesmo formato da tela do Clotheskin: `index.html` (marcação), `theme.css` (tokens de cor e forma), `styles.css` (componentes), `app.js` (lógica) e `assets/icon.svg`. Não há build, framework ou dependências externas. As regras visuais estão em [`UI.md`](UI.md). Ele é carregado pelo host Kindroid dentro de um iframe, no *slot* `panel` declarado em `src/kin.json`.

```text
┌─────────────── Host Kindroid ───────────────┐
│                                              │
│   ┌──────── iframe (slot: panel) ────────┐   │
│   │  screen/index.html                    │   │
│   │   ├─ UI (métricas, ações, diagnóstico)│   │
│   │   ├─ theme.css · styles.css · app.js  │   │
│   │   ├─ Estado em memória                │   │
│   │   ├─ Backup: localStorage             │   │
│   │   └─ Ponte: postMessage ◄────────────►│◄──┼── files.read / files.write
│   └───────────────────────────────────────┘   │        (status.json)
└──────────────────────────────────────────────┘
```

## Manifesto (`kin.json`)

| Campo | Valor | Descrição |
| --- | --- | --- |
| `kin` | `1` | Versão do formato de manifesto. |
| `name` | `Status Bar` | Nome exibido. |
| `purpose` | texto | Finalidade declarada do mini-app. |
| `screens[].slot` | `panel` | Onde a tela é exibida no host. |
| `screens[].entry` | `screen/index.html` | Arquivo de entrada. |

## Constantes principais

| Constante | Valor | Uso |
| --- | --- | --- |
| `PATH` | `status.json` | Arquivo lido/gravado no host. |
| `LOCAL_KEY` | `kindroid.status-bar.demo.v2` | Chave do backup em `localStorage`. |
| `SCHEMA` | `2` | Versão gravada do esquema. |
| `METRICS` | `energy, satiety, hydration, rest, health, hygiene, mood, social, closeness, socialBattery, friends, heard, romance, affection, attraction, security, stress` | Todos os valores, na ordem da tela. `satiety`…`hygiene` são sub-barras de `energy`; `closeness`…`heard`, de `social`; `affection`…`security`, de `romance`. |
| `DEFAULTS` | `{energy:74, satiety:68, hydration:57, rest:62, health:90, hygiene:75, mood:86, social:48, closeness:72, socialBattery:55, friends:40, heard:66, romance:64, affection:70, attraction:58, security:66, stress:23}` | Valores iniciais / reset. |
| `DELTA` | `{energy:-4, satiety:-3, hydration:-5, rest:-2, health:-1, hygiene:-4, mood:2, social:-1, closeness:-1, socialBattery:-3, friends:-2, heard:-1, romance:-1, affection:-2, attraction:-1, security:0, stress:3}` | Variação do "tick" de demonstração. |

## Protocolo da ponte

Toda a comunicação usa `window.parent.postMessage`. A origem de destino é derivada de `document.referrer` quando disponível (caso contrário, `'*'`).

### Mensagens enviadas pelo painel

```js
// Leitura
{ kin: 'files.read', path: 'status.json' }

// Escrita (com debounce de 140 ms)
{ kin: 'files.write', path: 'status.json', body: '<JSON serializado>' }
```

### Respostas esperadas do host

```js
{ kin: 'files.read',  path?: 'status.json', ok?: boolean, body?: string | object }
{ kin: 'files.write', path?: 'status.json', ok?: boolean }
```

### Regras de recebimento

Uma mensagem é ignorada se:

1. o painel não estiver em um iframe;
2. `event.source` não for `window.parent`;
3. a origem conhecida não coincidir com `event.origin`;
4. `kin` não for `files.read` nem `files.write`;
5. `path` estiver presente e for diferente de `status.json`.

Para `files.read`, a resposta só é aplicada se houver uma requisição pendente, se `ok !== false`, se o corpo for JSON válido conforme o esquema **e** se o usuário não tiver editado nada enquanto a leitura estava em andamento (`editCount` mudou desde o pedido). Neste último caso, as edições locais prevalecem e são regravadas no host.

### Quando o painel lê

- Ao abrir (dentro do Kindroid).
- Ao tocar em **Refresh status**.
- Em silêncio, quando o painel volta a ficar visível (`visibilitychange`): só registra no log se o estado mudou. É assim que o painel pega o que o companheiro gravou.

Antes de ler, uma gravação ainda no *debounce* é enviada na hora (o host responde em ordem, então a leitura já vê essa gravação). Se a última gravação falhou, o painel **não lê**: mostra o banner de erro com **Try again**, para não trocar edições ainda não salvas por um arquivo mais antigo.

## Edição manual

A edição é uma opção (**Settings → Edit the values by hand**), desligada por padrão: quem deve atualizar o status é o companheiro. Ligada, aparece o cartão **Edit by hand** com os controles deslizantes, o tick e o reset. A escolha, como o tema, fica no `localStorage` quando a moldura permite (`kindroid.status-bar.edit`, `kindroid.status-bar.theme`).

## Relação e romance

**Settings → Relationship** escolhe *Friend* (padrão) ou *Partner (romance)* (`kindroid.status-bar.relationship`). Com *Partner*, aparecem a barra **Romance** e suas linhas no editor manual. Os valores de romance ficam sempre no `status.json`; a escolha só decide se eles aparecem.

## Ciclo de vida

1. **Inicialização** — testa `localStorage`, carrega o backup local se válido e renderiza.
2. **Leitura inicial** — se estiver em um iframe, envia `files.read`.
3. **Alteração** — cada `commit` incrementa `revision`, atualiza `updatedAt`, salva em `localStorage`, re-renderiza, registra no log e agenda `files.write`.
4. **Diagnóstico** — o status do host muda para *Bridge responded* na primeira resposta válida.

## Estados de persistência

| Situação | Indicador exibido |
| --- | --- |
| Host respondeu | `Kindroid files (+ local backup)` |
| Sem host, `localStorage` disponível | `Browser local storage` |
| Sem host e sem `localStorage` | `Session only` |

## Validação do estado

A função `valid()` exige:

- objeto não-array com `schemaVersion` igual a `1` ou `2`;
- `revision` inteiro seguro ≥ 0;
- `updatedAt` string parseável como data;
- `values` com **exatamente** as chaves da versão, cada uma inteira entre 0 e 100: no `2`, `energy`, `satiety`, `hydration`, `rest`, `health`, `hygiene`, `mood`, `social`, `closeness`, `socialBattery`, `friends`, `heard`, `romance`, `affection`, `attraction`, `security`, `stress`; no `1`, `energy`, `mood`, `social`, `stress`.

`copyState()` sempre devolve um estado `2`: num estado `1`, completa as sub-barras com `DEFAULTS`. O arquivo no host passa a ser `2` na próxima gravação.

O equivalente formal está em [`schemas/status.schema.json`](../schemas/status.schema.json).
