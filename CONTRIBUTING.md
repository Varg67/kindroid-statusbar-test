# Guia de contribuição

Obrigado pelo interesse em contribuir com o **Status Bar**!

Ao contribuir, você concorda que sua contribuição será licenciada sob a [licença MIT](LICENSE) do projeto.

## Fluxo de trabalho

1. Crie uma branch a partir da `main` com um prefixo descritivo:
   - `feat/` nova funcionalidade
   - `fix/` correção de bug
   - `docs/` documentação
   - `chore/` manutenção
2. Faça commits pequenos e focados.
3. Atualize o [`CHANGELOG.md`](CHANGELOG.md) na seção **[Não lançado]**.
4. Abra um pull request preenchendo o template.

## Padrão de commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/):

```text
feat(panel): adiciona gráfico de histórico
fix(bridge): ignora respostas com path diferente
docs: atualiza diagrama de sequência
```

## Diretrizes de código

- **Sem dependências externas** e **sem requisições de rede** — é um requisito do projeto.
- A tela segue as regras de UI do Clotheskin ([`docs/UI.md`](docs/UI.md)): cores só em `theme.css`, uma coluna de ~390 pt, compatível com Safari 14.1.
- `src/screen/theme.css` é uma cópia idêntica do `screen/theme.css` do Clotheskin: mude o token lá primeiro e copie para cá.
- Preserve a acessibilidade: rótulos ARIA, foco visível, contraste e `prefers-reduced-motion`.
- Qualquer mudança no formato de `status.json` exige:
  - incrementar `schemaVersion`;
  - atualizar `schemas/status.schema.json` e `docs/ARCHITECTURE.md`;
  - prever a migração do formato anterior.
- Após alterar `src/`, regenere o pacote em `code/` (veja o README).

## Testando localmente

```bash
python3 -m http.server 8080 --directory src
```

Verifique:

- [ ] Modo standalone (abrindo o arquivo direto) funciona e persiste no `localStorage`.
- [ ] As barras mostram os valores (10 segmentos, o último parcial) nos dois temas.
- [ ] Com Relationship em *Partner*, a barra Romance aparece (e some com *Friend*).
- [ ] Tocar na Energia, no Social e no Romance abre e fecha as sub-barras de cada um; o copo e a bateria esvaziam com o valor.
- [ ] Um `status.json` com `schemaVersion: 1` ainda é lido.
- [ ] Com **Edit the values by hand** ligado: sliders, tick e reset funcionam; desligado, o editor some.
- [ ] Refresh status e exportação funcionam.
- [ ] Layout responsivo abaixo de 570 px.
- [ ] Nenhum erro no console.

## Versionamento

Seguimos [SemVer](https://semver.org/lang/pt-BR/). Ao lançar uma versão, atualize `APP_VERSION` em `src/screen/app.js` (mostrada em **Settings**), o README e o CHANGELOG.
