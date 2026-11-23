<div align="center">

# 📊 Status Bar — Painel experimental para Kindroid

**Um painel leve, open source e sem dependências, que exibe e persiste quatro métricas de status de um companheiro virtual.**

Desenvolvido para o **Apps Workshop do Kindroid (alpha)**.

![version](https://img.shields.io/badge/vers%C3%A3o-0.2.0-8db9ff)
![status](https://img.shields.io/badge/status-experimental-f8bf83)
![deps](https://img.shields.io/badge/depend%C3%AAncias-0-65d4a4)
![license](https://img.shields.io/badge/licen%C3%A7a-MIT-8db9ff)
![network](https://img.shields.io/badge/requisi%C3%A7%C3%B5es%20externas-nenhuma-65d4a4)

</div>

---

## Sumário

- [Visão geral](#visão-geral)
- [Objetivo](#objetivo)
- [Funcionalidades](#funcionalidades)
- [Como funciona](#como-funciona)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Começando](#começando)
- [Modelo de dados](#modelo-de-dados)
- [Privacidade e segurança](#privacidade-e-segurança)
- [Roadmap](#roadmap)
- [Contribuindo](#contribuindo)
- [Licença](#licença)

## Visão geral

O **Status Bar** é um *panel* (tela embutida) open source criado para o **Apps Workshop do Kindroid**, o ambiente de mini‑apps atualmente em fase alpha. Ele mostra um cartão de perfil de demonstração com quatro indicadores — **Energia**, **Humor**, **Social** e **Estresse** — exibidos como barras de 10 segmentos e salvos entre sessões. O objetivo é que o **próprio companheiro** atualize esses valores; a edição manual é só uma opção em **Settings**.

> [!IMPORTANT]
> Os valores são **fictícios e controlados manualmente**. O painel **não lê nem altera** atributos reais de nenhum Kin. É um ambiente de testes (sandbox).

## Objetivo

Este projeto existe para **validar a infraestrutura** necessária a um futuro painel de status de companheiros:

1. **Ponte de arquivos do Kindroid** — confirmar que um painel consegue ler e gravar um arquivo (`status.json`) através do host via `postMessage`.
2. **Persistência entre sessões** — garantir que o estado sobreviva ao fechamento do painel, com fallback para `localStorage`.
3. **Contrato de dados estável** — definir um esquema versionado e validado para as métricas.
4. **Padrão visual e de acessibilidade** — usar a mesma UI do [Clotheskin](https://github.com/Varg67/Clotheskin) (vidro claro, acento coral, tema Sage), responsiva e acessível, para manter consistência visual entre os apps. Regras em [`docs/UI.md`](docs/UI.md).

## Funcionalidades

| Recurso | Descrição |
| --- | --- |
| ⚡ Energia detalhada | Tocar na Energia abre cinco sub-barras ligadas a ela: **Satiety** (saciedade, ícone de chapéu de chef), **Hydration** (hidratação, um copo que esvazia junto com o valor), **Rest** (sono, o quanto está descansado; ícone de lua), **Health** (saúde; coração com pulso) e **Hygiene** (higiene; gota com brilho). |
| 👥 Social detalhado | Tocar no Social abre quatro sub-barras: **Closeness** (proximidade com você; dois corações), **Social battery** (disposição para interagir; uma bateria que descarrega junto com o valor), **Friends** (contato com outras pessoas; grupo) e **Feeling heard** (sentir-se ouvido; balão com coração). |
| 💞 Romance (opcional) | Barra própria, separada do Social, que só aparece com **Settings → Relationship → Partner**. Abre em **Affection** (carinho e contato físico; mão com coração), **Attraction** (paixão; chama) e **Security** (segurança na relação; escudo com coração). Desligada por padrão: nem todo companheiro é romântico. |
| 📊 Barras de 10 segmentos | Cada segmento vale 10%; o último aceso enche em parte (74% = 7 cheios + 0,4). Vidro líquido no tema do app. |
| ✏️ Edição manual (opcional) | Desligada por padrão. Em **Settings → Edit the values by hand**: controles deslizantes, tick de demonstração (`energia −4`, `humor +2`, `social −1`, `estresse +3`) e reset. |
| 💾 Persistência dupla | Grava no host Kindroid (`status.json`) e mantém backup no `localStorage`. |
| 🔄 Atualizar status | **Refresh status** lê o `status.json` de novo; o painel também confere sozinho quando volta a ficar visível. Edições locais nunca são sobrescritas. |
| ⬇️ Exportar JSON | Baixa um *snapshot* do estado atual (`status-bar-state.json`). |
| 🩺 Diagnóstico | Mostra o estado da ponte com o host e o tipo de persistência em uso. |
| 📝 Log de atividades | Histórico das últimas 6 ações, na seção recolhível **Activity**. |
| 🎨 Temas | Mesmo visual do Clotheskin: tema *Warm* (padrão do Kindroid) ou *Sage green*, escolhido em **Settings**. |
| ♿ Acessibilidade | Rótulos ARIA, anúncios para leitores de tela, foco visível, alvos de toque de 44 px e `prefers-reduced-motion`. |

## Como funciona

```mermaid
sequenceDiagram
    participant P as Painel (iframe)
    participant H as Host Kindroid
    participant L as localStorage

    P->>L: Carrega backup local (se válido)
    P->>H: postMessage {kin: "files.read", path: "status.json"}
    H-->>P: {kin: "files.read", ok, body}
    alt corpo válido e sem edições locais
        P->>L: Atualiza backup
    end
    Note over P: Usuário altera uma métrica
    P->>L: Salva imediatamente
    P->>H: postMessage {kin: "files.write", path, body} (debounce 140 ms)
    H-->>P: {kin: "files.write", ok}
```

Detalhes completos do protocolo e das regras de validação estão em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Estrutura do repositório

```text
.
├── src/                    # Código-fonte legível do painel
│   ├── kin.json            # Manifesto do mini-app (nome, propósito, telas)
│   └── screen/             # Painel (sem build)
│       ├── index.html      # Marcação
│       ├── theme.css       # Tokens de cor/forma (cópia idêntica do Clotheskin)
│       ├── styles.css      # Componentes (mesmas classes do Clotheskin)
│       ├── app.js          # Lógica, ponte e ícones
│       └── assets/icon.svg # Ícone do app
├── data/<id>/status.json   # Estado persistido de exemplo
├── code/                   # Pacotes originais exportados (.tar.gz e git bundle)
├── programs.json           # Registro do programa no workspace
├── schemas/                # JSON Schema do estado persistido
└── docs/                   # Documentação técnica
```

> O identificador interno do programa é `l2db25ce23fa61463f3ab`.

## Começando

Não há etapa de build nem dependências. Basta servir a pasta `src/`:

```bash
python3 -m http.server 8080 --directory src
```

Depois abra <http://localhost:8080/screen/index.html>.

Fora de um iframe, o painel roda em **modo standalone**: a ponte com o Kindroid fica inativa e o estado é salvo apenas no `localStorage` do navegador.

### Regenerar o pacote

```bash
tar -czf code/l2db25ce23fa61463f3ab.tar.gz -C src kin.json screen
```

## Modelo de dados

```json
{
  "schemaVersion": 2,
  "revision": 0,
  "updatedAt": "2026-11-17T06:00:00.000Z",
  "values": { "energy": 74, "satiety": 68, "hydration": 57, "rest": 62, "health": 90, "hygiene": 75, "mood": 86,
              "social": 48, "closeness": 72, "socialBattery": 55, "friends": 40, "heard": 66,
              "romance": 64, "affection": 70, "attraction": 58, "security": 66, "stress": 23 }
}
```

| Campo | Tipo | Regra |
| --- | --- | --- |
| `schemaVersion` | inteiro | `2` (gravado pelo painel). Um arquivo `1` ainda é lido e convertido. |
| `revision` | inteiro ≥ 0 | Incrementado a cada alteração. |
| `updatedAt` | string ISO 8601 | Momento da última alteração. |
| `values.*` | inteiro 0–100 | Exatamente as chaves `energy`, `satiety`, `hydration`, `rest`, `health`, `hygiene`, `mood`, `social`, `closeness`, `socialBattery`, `friends`, `heard`, `romance`, `affection`, `attraction`, `security`, `stress` (no `1`: só `energy`, `mood`, `social`, `stress`). |

`satiety`, `hydration`, `rest`, `health` e `hygiene` são as sub-barras da energia; `closeness`, `socialBattery`, `friends` e `heard` são as do social; `affection`, `attraction` e `security` são as do romance. `romance` e suas sub-barras são sempre gravados, mesmo quando a barra está escondida (relação *Friend*), então trocar a relação não perde nada. Todas seguem **maior é melhor** (`rest` alto = descansado, `socialBattery` cheia = com vontade de interagir). Por enquanto cada barra principal e suas sub-barras são independentes: a regra que liga a energia a eles ainda não foi definida.

Ao ler um arquivo `schemaVersion: 1`, o painel completa as sub-barras da energia com os valores de exemplo e grava como `2` na próxima alteração.

Esquema formal: [`schemas/status.schema.json`](schemas/status.schema.json).

## Privacidade e segurança

- **Nenhuma requisição externa** — não há chamadas de rede, CDNs ou analytics.
- **Mensagens filtradas** — só aceita `postMessage` vindos de `window.parent` e, quando conhecida, da origem do `document.referrer`.
- **Validação estrita** — qualquer estado fora do esquema é descartado.
- **Sem dados reais** — nenhum atributo de Kin é lido ou modificado.

Para reportar vulnerabilidades, veja [`SECURITY.md`](SECURITY.md).

## Roadmap

- [x] **v0.1.0** — Protótipo inicial com as quatro métricas.
- [x] **v0.2.0** — Adaptação ao formato de painel do Kindroid, ponte de arquivos e diagnóstico.
- [ ] Testes automatizados de validação do esquema e da ponte (mock do host).
- [x] Esquema `schemaVersion` 2 com as sub-barras da energia (saciedade, hidratação, sono, saúde e higiene) , do social (proximidade, bateria social, amigos, sentir-se ouvido) e romance opcional (carinho, atração, segurança), lendo arquivos `1`.
- [ ] Regra que liga cada barra principal às suas sub-barras.
- [ ] Talvez: sub-barra de esforço físico (*fitness*).
- [ ] Buffs e debuffs temporários (substâncias como café; ciúme e saudade no romance), separados das barras.
- [ ] Atualização pelo próprio companheiro.
- [ ] Histórico/gráfico de evolução das métricas.
- [ ] Integração opcional com dados reais do Kin, mediante permissão explícita.
- [ ] Internacionalização (pt-BR / en).

## Contribuindo

Contribuições são bem-vindas! Leia o [guia de contribuição](CONTRIBUTING.md) e consulte o [CHANGELOG](CHANGELOG.md) para o histórico de versões.

## Licença

Distribuído sob a licença [MIT](LICENSE). Você pode usar, modificar e redistribuir livremente, mantendo o aviso de copyright.

> Este é um projeto independente da comunidade e não é afiliado oficialmente ao Kindroid. "Kindroid" é marca de seus respectivos proprietários.
