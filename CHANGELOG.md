# Changelog

Todas as mudanças relevantes deste projeto são documentadas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado
- Licença MIT: o projeto passa a ser open source.
- Código-fonte extraído para `src/` para facilitar leitura e revisão.
- Documentação: README, arquitetura, guia de contribuição, política de segurança.
- JSON Schema do estado persistido (`schemas/status.schema.json`).
- Templates de issue e pull request, `.editorconfig` e `.gitignore`.
- Seletor de tema em **Settings** (*Warm* ou *Sage green*), como no Clotheskin.
- Ícone do app (`screen/assets/icon.svg`) e regras de UI em `docs/UI.md`.
- Energia detalhada: tocar na barra de energia abre cinco sub-barras: **Satiety** (chapéu de chef), **Hydration** (um copo que esvazia junto com o valor), **Rest** (sono, lua), **Health** (coração com pulso) e **Hygiene** (gota com brilho). Também no editor manual.
- Social detalhado: tocar no social abre quatro sub-barras, **Closeness** (dois corações), **Social battery** (uma bateria que descarrega junto com o valor), **Friends** (grupo) e **Feeling heard** (balão com coração). O mecanismo de abrir e fechar agora serve para qualquer barra.
- Romance opcional: **Settings → Relationship** (*Friend* ou *Partner*). Com *Partner* aparece a barra **Romance**, separada do Social, com **Affection** (mão com coração), **Attraction** (chama) e **Security** (escudo com coração). Os valores ficam sempre gravados. Também no editor manual.
- Esquema `schemaVersion: 2` com as sub-barras da energia e do social; arquivos `schemaVersion: 1` continuam sendo lidos e são convertidos na próxima gravação.
- Barras de status com 10 segmentos de vidro líquido (um por 10%, o último parcial), no lugar dos controles deslizantes.
- Opção **Edit the values by hand** em Settings (desligada por padrão): o cartão de edição manual só aparece com ela.
- **Refresh status** e leitura silenciosa quando o painel volta a ficar visível, para mostrar o que o companheiro gravou.

### Alterado
- A tela passa a usar a UI e as regras de UI do Clotheskin, para consistência visual: tokens de `theme.css` (cópia idêntica), vidro claro com acento coral, cartão com linhas de métrica, botões em pílula, ícones próprios e uma coluna de ~390 pt.
- A tela foi dividida em `index.html`, `theme.css`, `styles.css` e `app.js`, como no Clotheskin.
- Diagnóstico, log e informações viraram seções recolhíveis (**Diagnostics**, **Activity**, **Settings**); o nome do app fica só para leitores de tela, porque o Kindroid já o mostra.
- O status na tela principal passa a ser só leitura: o objetivo é que o próprio companheiro o atualize. O tick e o reset foram para o editor manual; a exportação foi para Settings.
- Uma leitura do host só é ignorada se houve edição **durante** a leitura (antes: qualquer edição desde a abertura bloqueava novas leituras).
- Avisos passageiros (*toasts*) trocados por anúncios a leitores de tela e por *banners* no cartão (erro de gravação com **Try again**).
- Protocolo da ponte inalterado.

## [0.2.0] - 2026-11-17

### Adicionado
- Adaptação ao formato de painel do Kindroid (`kin.json`, slot `panel`).
- Ponte de arquivos via `postMessage` (`files.read` / `files.write`) para `status.json`.
- Painel de diagnóstico (interface, host, persistência, dados do Kin).
- Log de atividades, exportação JSON e recarregamento do estado salvo.

### Alterado
- Modelo de dados mantido idêntico ao da v0.1.0 (`schemaVersion: 1`).

## [0.1.0]

### Adicionado
- Protótipo inicial com as métricas Energia, Humor, Social e Estresse.

[Não lançado]: https://github.com/Varg67/kindroid-statusbar-test/compare/main...HEAD
[0.2.0]: https://github.com/Varg67/kindroid-statusbar-test/commits/main
