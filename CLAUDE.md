# CLAUDE.md — Maré & Pesca

Instruções para o Claude (ou qualquer pessoa) continuar este projeto. Leia antes de mudar qualquer coisa.

## O que é
Guia de pescaria **offline**: maré (curva, preamar/baixa-mar, tipo de maré), lua, sol, vento e pressão, espécies, pontos conhecidos, "Meus pontos" (GPS), regras e defesos, dicas para iniciantes.
- Roda como página web/PWA e vira app Android com **Capacitor** (`appId: br.com.marepesca.app`, `webDir: www`).
- Dono: Clauber (São Luís/MA). Começou por São Luís; hoje tem 10 regiões.
- Idioma do app, dos textos e das conversas: **português do Brasil**, linguagem simples para pescador.

## Regiões
| Macro | Região (id) | Tipo | Arquivo de maré |
|---|---|---|---|
| Nordeste | São Luís (`sao-luis`) | mar, **arquivo escrito à mão** | dentro de `sao-luis.js` (+ `ferramentas/tabua-sao-luis.txt`) |
| Nordeste | Fortaleza, Recife, Canavieiras | mar, **arquivo gerado** | `ferramentas/mares/<arquivo>.json` |
| Sudeste | Bertioga, Angra dos Reis | mar, gerado | idem |
| Sul | Florianópolis, São Francisco do Sul | mar, gerado | idem (`sfs`) |
| Norte | Manaus, Barcelos | **rio** (sem maré, campo `rio` com fase por mês) | — |

## Estrutura
```
www/                       ← tudo que vai para o app
  index.html               abas: #hoje #semana #peixes #pontos #mais
  css/app.css
  js/nucleo.js             namespace window.PESCA, utilidades, ler/gravar (localStorage com try/catch)
  js/mare.js               motor de maré: tábua + modelo harmônico + "pontes" entre os dois
  js/astro.js              lua e sol (calculados no aparelho)
  js/clima.js              vento, pressão, chuva (chance e mm) e umidade (Open-Meteo, com cache)
  js/app.js                telas, gráfico da maré, filtros, lista de regiões
  js/meuspontos.js         pontos do usuário, GPS, backup, "Como chegar"
  js/dicas.js              Guia do iniciante (modalidades, nós, erros)
  js/fotos.js              fotos reais dos peixes (iNaturalist / Wikimedia Commons) + crédito
  data/regioes/*.js        uma região por arquivo: PESCA.registrarRegiao({...})
  sw.js                    service worker (cache offline) — tem a VERSAO
ferramentas/
  regioes_novas.py         GERA as 9 regiões (todas menos São Luís)
  ajustar_mare.py          tábua (.txt) → campos tabua + harmonico
  importar_tabua_dhn.py    importa o PDF anual da Marinha (DHN) e atualiza a região
  gerar_html_unico.py      junta o app num só arquivo: mare-pesca.html
  mares/*.txt|*.json       tábuas das regiões geradas
README.md                  guia completo (Capacitor, GPS, segurança, marés)
```

## Regras do projeto (não quebrar)
1. **Scripts clássicos, sem módulos ES, sem build, sem framework.** Tem que abrir por `file://`, WebView e PWA.
2. **Dados separados do código**: conteúdo de região só em `www/data/regioes/`.
3. **Nunca edite à mão** os arquivos gerados (`florianopolis.js`, `sao-francisco-do-sul.js`, `bertioga.js`, `angra-dos-reis.js`, `recife.js`, `fortaleza.js`, `canavieiras.js`, `manaus.js`, `barcelos.js`). Edite `ferramentas/regioes_novas.py` e rode `cd ferramentas && python3 regioes_novas.py`. Confira com `diff` que só os arquivos esperados mudaram.
4. `sao-luis.js` é escrito à mão: edite direto.
5. **Toda mudança em `www/` → aumente `VERSAO` em `www/sw.js`** (ex.: `mare-pesca-v2.2.7` → `v2.2.8`). Arquivo novo em `www/` → coloque também em `ARQUIVOS` do `sw.js` e no `index.html`.
6. Segurança: tudo que vai para a tela passa por `esc()`; backup importado passa por `higienizar()`. Não use `innerHTML` com dado do usuário sem escapar.
7. localStorage sempre via `P.ler` / `P.gravar` (já têm try/catch).
8. Vento/pressão: Open-Meteo grátis é **uso não comercial** e exige o crédito "Open-Meteo.com" (já aparece no card). Se o app for pago/comercial, trocar de plano ou de fonte.
9. Fotos dos peixes (`js/fotos.js`): **fotos reais**. Para cada nome (espécie do `MAPA` → outras espécies citadas no card → gênero → família) tenta o **iNaturalist** (foto principal → galeria do táxon → registros "grau de pesquisa" com licença livre) e depois a **Wikimedia** (Wikidata P18 → Wikipédia em inglês → busca no Commons), antes de passar ao próximo nome. Recusa gravuras/desenhos/pinturas, comida, mapas e avisos de "sem imagem". Legenda: autor + licença + fonte (obrigatório) e aviso "espécie parecida" quando não é a espécie exata. iNaturalist no máximo 1 pedido/s; erro temporário não vira "sem foto"; "sem foto" expira em 7 dias. **Licença NC**: `ACEITA_NC = true` aceita fotos "não comercial" — se o app passar a ser pago, mudar para `false`. Sem foto nenhuma → só o botão **"Ver fotos ↗"**.

## Como fazer as tarefas mais comuns

### Adicionar uma espécie
- **São Luís**: em `sao-luis.js`, no array `especies`, antes do item `bagre`:
  ```js
  {id:"xxx",nome:"Nome (outro nome)",cientifico:"Gênero espécie (Família)",ambientes:["estuário","praia","pedra"],
   onde:"...", iscas:"...", epoca:"...", dica:"..."},
  ```
  e, se fizer sentido, uma linha no `calendario`: `{nome:"Nome", meses:[2,2,2,2,2,2,2,2,2,2,2,2]}` (0 = fraco, 3 = melhor).
- **Outras regiões**: em `regioes_novas.py`, dentro do `especies=[...]` da região, use `sp("id","Nome","Científico",[ambientes],"onde","iscas","época","dica")`; calendário com `cal("Nome",[12 valores])`. Depois rode o gerador.
- Ambientes usados no mar: `praia`, `estuário`, `pedra`, `embarcada`; no rio: `rio`, `lago`, `igarapé`, `praia`, `embarcada`. Os filtros da aba Peixes saem desses valores.
- **Confirme o nome científico antes** (nome popular muda muito de lugar para lugar). Se não tiver certeza, escreva "identificação a confirmar" no campo `cientifico` e diga isso ao usuário.
- Espécie nova com nome científico que não é um binômio simples (várias espécies, "spp.", família) → adicione a linha no `MAPA` de `js/fotos.js` apontando para a espécie da foto.
- Peixe perigoso: aviso no começo da `dica` (ex.: baiacu → "NÃO COMA: ... ligue 192"); ferrões e espinhos (bagres, guaivira, pacamão).

### Espécies já cadastradas (São Luís)
pescada, camurupim, robalo, corvina, peixe-pedra, jiquiri/roncador, carapitanga, parati barbudo (a confirmar), uriacica amarelo, guaivira/tibiro, pacamão, pampo, baiacu, bagres, serra, tainha, xaréu, pargo.
Pacamão também em Recife e Fortaleza; baiacu em todas as regiões menos Barcelos; pampo em todas as regiões de mar.

### Adicionar uma região
Siga a seção "Adicionar uma nova região" do `README.md`. Coloque no `regioes_novas.py` (regiões de mar precisam de tábua em `ferramentas/mares/`), adicione o `<script>` no `index.html` e o arquivo no `sw.js`. Campos: `macro` (Norte/Nordeste/Sudeste/Sul), `fusoHoras`, `lat`/`lon`, `mare` **ou** `rio`, `especies`, `pontos`, `calendario`, `defesos`, `alertas`, `regras`, `checklist`, `seguranca`, `links`.

### Atualizar as marés (uma vez por ano)
São Luís: de 17 a 30/11/2026 a tábua é a da Marinha (estação 11 - São Luís); os outros dias vêm do temperaturadomar.pt corrigido pela Marinha (~6 min de diferença) até importar o PDF oficial. Hoje a tábua real cobre de semanas a ~3 meses; fora dela o app usa o modelo harmônico e mostra "Estimativa". Plano: **1 ano de tábua da Marinha por região**, renovado todo ano.
1. Baixar o PDF de cada porto em marinha.mil.br/chm → Tábuas de Maré (o site bloqueia download automático; o usuário baixa).
2. `python ferramentas/importar_tabua_dhn.py --listar` mostra a estação de cada região (Canavieiras usa Ilhéus; Bertioga usa Santos).
3. `python ferramentas/importar_tabua_dhn.py --regiao recife recife-2027.pdf --simular` → conferir avisos → rodar sem `--simular`.
4. Aumentar a VERSAO do `sw.js`.
O script junta com a tábua atual, descarta a antiga se o nível de referência for diferente (> 0,15 m), descarta marés com mais de 30 dias e reajusta o modelo. Ainda **não foi testado com um PDF real da Marinha** (só com réplicas do layout) — no primeiro uso, rodar com `--simular` e ajustar o leitor se aparecer aviso de layout.

## Motor de maré (cuidado ao mexer)
- Tábua compacta: `AAMMDDHHMM` + `H`/`L` + altura, separadas por `;`, **horário local** da região.
- Modelo: M2, S2, N2, K1, O1, M4, MS4 ajustados por mínimos quadrados (T0 = 2026-01-01 UTC).
- "Pontes": um extremo do modelo antes e outro depois da tábua para a curva não quebrar.
- Tipo de maré (grande/média/pequena) usa a **amplitude do dia** contra `limiteMareGrande` / `limiteMarePequena`.
- Gráfico: escala real 0–7 m (compara regiões); botão de escala "ampliada" fixa por região.
- Depois de mexer, teste a continuidade: maior salto da altura por minuto deve ser pequeno (≈ 0,03 m em São Luís, < 0,015 m nas outras). Já houve dois bugs de "quebra" na curva (São Francisco do Sul e no fim da tábua).

## Testar
```bash
cd www && python3 -m http.server 8765      # abrir http://localhost:8765
```
- Teste rápido dos dados: `node` carregando `js/nucleo.js`, `js/mare.js` e a região (`global.window = global; global.PESCA = {}`).
- Teste de tela: playwright com Chrome; bloqueie `api.open-meteo.com`; troque de região com `localStorage.setItem('pesca-regiao', JSON.stringify('<id>'))`.
- Confira sempre: sem erros no console, espécie nova aparece na aba Peixes, curva da maré contínua.

## Entrega
1. Testar.
2. Aumentar a VERSAO no `sw.js`.
3. Gerar o arquivo único para celular: `python3 ferramentas/gerar_html_unico.py` → `mare-pesca.html` (tudo embutido, abre por `file://`).
4. Publicar: `git push` para github.com/claubercutrimcc-bot/Mare-Pesca (branch `main`); o GitHub Pages publica a pasta `www/` sozinho (`.github/workflows/pages.yml`) em https://claubercutrimcc-bot.github.io/Mare-Pesca/
5. Gerar o zip do projeto (`mare-pesca.zip`, sem `node_modules`) se precisar mandar o projeto.
6. Versão publicada para ver no navegador: artifact "Maré & Pesca" (slug `880b6c7f-843a-4cea-ad71-743a0857c09a`). Na página publicada o vento/pressão e o GPS não funcionam (bloqueio do navegador da página); no app instalado funcionam.
7. Android: `npx cap sync android` e `npx cap open android` (ver README).

## Como responder ao usuário
- **Antes de publicar qualquer coisa (git push / GitHub Pages / artifact), mostrar a prévia e perguntar se pode publicar.** Só publicar depois do "pode".
- Português, direto, sem jargão. Ele é analista de dados, mas não é programador de app.
- Quando incluir um peixe, dizer o nome científico, de onde veio a confirmação e se ficou alguma dúvida de identificação.
- Regras e defesos mudam: confirmar na fonte oficial antes de afirmar.
