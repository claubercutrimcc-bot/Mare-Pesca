# Maré & Pesca

Guia de pescaria offline: maré, lua, sol, espécies, pontos, calendário, defesos e checklist.
Regiões: **Norte** — Manaus e Barcelos (AM, modo rio) · **Nordeste** — São Luís (MA), Fortaleza (CE), Recife (PE), Canavieiras (BA) · **Sudeste** — Bertioga (SP), Angra dos Reis (RJ) · **Sul** — Florianópolis e São Francisco do Sul (SC).

O mesmo código roda como site, como PWA (app instalável pelo navegador) e como **app Android**, empacotado com o Capacitor.

---

## Estrutura

```
mare-pesca/
├── www/                       ← o app inteiro (é isso que vai dentro do Android)
│   ├── index.html             ← telas: Hoje, 7 dias, Peixes, Pontos, Mais
│   ├── css/app.css            ← visual mobile (barra inferior, áreas seguras do Android)
│   ├── js/
│   │   ├── nucleo.js          ← registro de regiões, datas, armazenamento local
│   │   ├── mare.js            ← motor de maré (tábua + modelo harmônico)
│   │   ├── astro.js           ← lua e sol (calculados no aparelho)
│   │   ├── clima.js           ← vento, chuva, umidade e pressão (Open-Meteo)
│   │   ├── fotos.js           ← fotos reais dos peixes (iNaturalist / Wikimedia)
│   │   ├── dicas.js           ← guia do iniciante
│   │   ├── meuspontos.js      ← pontos do usuário, GPS e backup
│   │   └── app.js             ← interface e navegação
│   ├── data/regioes/          ← uma região por arquivo (10 regiões)
│   │   └── sao-luis.js        ← dados de São Luís (marés, peixes, pontos, regras)
│   ├── icons/                 ← ícones 192, 512 e maskable
│   ├── manifest.webmanifest   ← nome, cores e ícones do app
│   └── sw.js                  ← funciona sem internet (cache)
├── ferramentas/               ← gerador das regiões, marés (Marinha), HTML único
├── .github/workflows/         ← publicação automática no GitHub Pages
├── CLAUDE.md                  ← instruções para continuar o projeto
├── resources/icon.png         ← ícone 1024 px (para gerar os ícones do Android)
├── capacitor.config.json      ← id do app: br.com.marepesca.app
└── package.json
```

**Regra principal:** código e dados ficam separados. Para mudar conteúdo, mexa só em `data/regioes/`.

---

## Publicar no GitHub Pages

O site é a pasta `www/`. O workflow `.github/workflows/pages.yml` publica essa pasta a cada push na branch `main`.

Uma vez só, no repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**. O endereço fica `https://<usuário>.github.io/<repositório>/`.

No celular, abra o endereço no Chrome e use **⋮ → Instalar app** (ou "Adicionar à tela inicial"): vira um app com ícone, funciona offline, e o GPS, o vento/chuva e as fotos funcionam (o GitHub Pages usa HTTPS).

Para um arquivo único que abre sem servidor: `python ferramentas/gerar_html_unico.py` → `mare-pesca.html`.

## Testar no computador

O app abre direto com dois cliques em `www/index.html`.
Para testar o modo offline (service worker), sirva a pasta:

```bash
npx http-server www -p 8080 -c-1
# ou: cd www && python -m http.server 8080
```

Abra `http://localhost:8080` e use o modo celular do navegador (F12 → ícone de celular).

---

## Gerar o app Android (Capacitor)

Pré-requisitos: **Node.js** (LTS) e **Android Studio** (com SDK e um emulador ou celular em modo desenvolvedor).

```bash
# 1. dentro da pasta do projeto
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli

# 2. cria o projeto Android (pasta android/) usando capacitor.config.json
npx cap add android

# 3. ícones e splash a partir de resources/icon.png
npm install -D @capacitor/assets
npx capacitor-assets generate --android --iconBackgroundColor "#0b3a53" --splashBackgroundColor "#0b3a53"

# 4. copia o www/ para dentro do Android e abre o Android Studio
npx cap sync android
npx cap open android
```

No Android Studio: **Run ▶** para testar no celular/emulador.
Para publicar: **Build → Generate Signed App Bundle (.aab)** e envie o `.aab` no Google Play Console.

> Sempre que alterar algo em `www/`, rode `npx cap sync android` antes de gerar de novo.

### Antes de publicar na Play Store
- Troque o `appId` em `capacitor.config.json` (ex.: `br.com.seunome.marepesca`) **antes** do `cap add android`. Depois de publicado, ele não muda mais.
- Guarde a keystore de assinatura em local seguro (sem ela não dá para atualizar o app).
- Aumente `versionCode` e `versionName` em `android/app/build.gradle` a cada versão.
- A Play exige política de privacidade. O app não coleta dados (tudo fica no aparelho), mas o link é obrigatório.

### Alternativa sem Capacitor (TWA)
Se o app estiver hospedado num site (https), dá para empacotar com o **Bubblewrap** (Trusted Web Activity) usando o `manifest.webmanifest`. Funciona, mas depende do site no ar. O Capacitor leva os arquivos dentro do APK.

---

## Meus pontos (GPS) no Android

Os pontos salvos ficam no aparelho (`localStorage`, isolado na camada `PESCA.Armazem` em `js/meuspontos.js`).
Para o GPS funcionar no app Android:

```bash
npm install @capacitor/geolocation
npx cap sync android
```

E em `android/app/src/main/AndroidManifest.xml`, dentro de `<manifest>`:

```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

O app já detecta o plugin sozinho (se não houver, usa o GPS do navegador).
Para guardar os pontos de forma mais robusta no futuro (ex.: SQLite ou `@capacitor/preferences`), basta trocar as funções de `PESCA.Armazem`. A tela não muda.

Política de privacidade (Play Store): a localização é usada só para salvar os pontos no próprio aparelho. Nada é enviado.

## Tempo: vento, chuva, umidade e pressão (Open-Meteo)

`js/clima.js` busca vento (velocidade, direção, rajadas), pressão ao nível do mar, **chance e quantidade de chuva** e **umidade** na API da **Open-Meteo**: até 16 dias de previsão, de hora em hora, sem chave de API. A última previsão fica guardada no aparelho para uso sem sinal. A tendência da pressão compara com 24 h antes, para não confundir com o sobe-e-desce diário normal nos trópicos.

**Atenção à licença antes de monetizar:**
- A API gratuita é **só para uso não comercial** (até 10.000 chamadas/dia).
- Se o app for vendido, tiver anúncios ou assinatura, é preciso contratar um plano comercial da Open-Meteo, trocar de provedor ou hospedar a própria instância (o código é aberto).
- Em qualquer caso, os dados exigem o crédito "Open-Meteo.com", que o app já mostra.

A página publicada no Claude bloqueia chamadas externas, então ali o card mostra "Não foi possível baixar a previsão". No GitHub Pages, no arquivo `mare-pesca.html` e no app Android funciona normalmente.

## Segurança — checklist antes de publicar

- [ ] **Keystore:** guarde o arquivo e a senha em dois lugares (ex.: pendrive + nuvem). Ative o **Play App Signing**.
- [ ] **Conta Google Play Console** com verificação em duas etapas.
- [ ] **Minificar o JS** antes do `cap sync` (ex.: `npx terser`). Não impede cópia, só dificulta.
- [ ] **Release sem depuração:** gere o .aab em modo *release* (WebView não inspecionável).
- [ ] **Dependências em dia:** `npm outdated` / `npm audit` de vez em quando (só usa Capacitor).
- [ ] **Política de privacidade** dizendo que localização e pontos ficam só no aparelho.
- [x] Textos digitados pelo usuário e backups importados são validados e escapados antes de aparecer na tela.

## Regiões de rio (sem maré)

Uma região sem o campo `mare` e com o campo `rio` entra no **modo rio**: a curva de maré dá lugar às fases típicas do rio (enchente, cheia, vazante, seca) mês a mês. Veja `manaus.js` e `barcelos.js`.

As 9 regiões novas são geradas por `ferramentas/regioes_novas.py` (dados + marés de `ferramentas/mares/`). Edite o script e rode `python ferramentas/regioes_novas.py` para regravar os arquivos.

## Fotos das espécies

`js/fotos.js` mostra uma **foto real** de cada peixe, buscada pelo nome científico:
1. **iNaturalist** (foto principal da espécie → galeria → registros conferidos por especialistas, só licenças livres);
2. **Wikimedia** (foto oficial no Wikidata → Wikipédia em inglês → busca no Commons).

Gravuras antigas, desenhos, fotos de comida, mapas e avisos de "sem imagem" são recusados. Se a espécie não tiver foto, o app tenta outras espécies do card, depois o gênero e a família, e a legenda avisa "espécie parecida". Embaixo de cada foto aparecem autor, licença e fonte (exigência das licenças). Sem foto nenhuma, o card fica só com o botão **"Ver fotos ↗"**.

As fotos precisam de internet na primeira vez; depois ficam guardadas no aparelho.

**Licença:** muitas fotos do iNaturalist são "não comercial" (CC BY-NC). Se o app passar a ser pago, mude `ACEITA_NC` para `false` em `js/fotos.js`.

## Adicionar uma nova região

1. Copie `www/data/regioes/sao-luis.js` → ex.: `barreirinhas.js`.
2. Troque `id`, `macro` (Norte/Nordeste/Sudeste/Sul), `nome`, `uf`, `lat`, `lon`, `fusoHoras` e os dados (espécies, pontos, calendário, defesos, regras, links).
3. **Maré:** substitua `mare.tabua` pela tábua da nova região (formato `AAMMDDHHMM` + `H`/`L` + altura, separado por `;`) e gere o `mare.harmonico` com `ferramentas/ajustar_mare.py` (ou use `ferramentas/importar_tabua_dhn.py` com o PDF da Marinha).
4. Inclua no `index.html`, antes do `js/app.js`:
   ```html
   <script src="data/regioes/barreirinhas.js"></script>
   ```
5. Inclua o arquivo na lista `ARQUIVOS` do `sw.js` e aumente a `VERSAO`.

A região passa a aparecer no seletor (toque no nome da cidade, no topo).

---

## Atualizar as marés (uma vez por ano)

Hoje a tábua embutida cobre poucas semanas ou meses por região. Fora dela o app usa o **modelo harmônico** ajustado à tábua e mostra o selo "Estimativa". Com um ano inteiro de tábua real o modelo também fica bem mais preciso para os anos seguintes.

O plano é **1 ano de tábua oficial da Marinha por região**, renovado a cada ano numa nova versão do app.

### Passo a passo

1. Quando a Marinha publicar a tábua do ano seguinte (normalmente no fim do ano), baixe o PDF de cada porto em
   **marinha.mil.br/chm → Tábuas de Maré → ano → estado → porto**.
   O script não baixa sozinho porque o site da Marinha bloqueia downloads automáticos.
2. Veja qual estação usar em cada região:
   ```bash
   python ferramentas/importar_tabua_dhn.py --listar
   ```
   | Região | Estação da Marinha |
   |---|---|
   | São Luís | São Luís (MA) |
   | Fortaleza | Porto de Mucuripe – Fortaleza |
   | Recife | Porto do Recife |
   | Canavieiras | Porto de Ilhéus – Malhado (a mais próxima) |
   | Bertioga | Porto de Santos (a mais próxima) |
   | Angra dos Reis | Porto de Angra dos Reis |
   | São Francisco do Sul | Porto de São Francisco do Sul |
   | Florianópolis | Porto de Florianópolis |
3. Confira a leitura sem gravar nada, depois grave:
   ```bash
   pip install numpy pdfplumber
   python ferramentas/importar_tabua_dhn.py --regiao recife ~/Downloads/recife-2027.pdf --simular
   python ferramentas/importar_tabua_dhn.py --regiao recife ~/Downloads/recife-2027.pdf
   ```
4. Aumente a `VERSAO` em `www/sw.js` e gere a nova versão do app.

### O que o script faz
- Lê o PDF da Marinha (4 meses por página, duas colunas de dias por mês, marés no formato `HHMM altura`).
- Marca preamar e baixa-mar e confere se há buracos, marés repetidas ou dias com mais de 4 marés.
- Junta com a tábua atual, sem perder os dias que a nova ainda não cobre. Se as duas usam níveis de referência diferentes (diferença acima de 0,15 m), descarta a antiga para a curva não ter degrau.
- Descarta marés com mais de 30 dias (mude com `--desde AAAA-MM-DD`; use `--substituir` para não juntar).
- Reajusta o modelo harmônico com o período todo e grava a região:
  - São Luís: direto em `www/data/regioes/sao-luis.js` (cópia em `ferramentas/tabua-sao-luis.txt`);
  - demais: em `ferramentas/mares/<arquivo>.json` e regera os arquivos com `regioes_novas.py`.
- Mostra os limites de maré grande/pequena sugeridos pela amplitude do ano, para você conferir com os do app.
- Também aceita `.txt` com uma maré por linha (`2027-01-01 03:31 2.25`, com ou sem `H`/`L`).

Um ano ocupa ~22 KB por região. Para navegação, use sempre a tábua oficial da Marinha.

---

## Próximos passos sugeridos
- Mais regiões (Barreirinhas, Tutóia, Cururupu, Raposa…).
- Notificação local de "preamar em 1 h" (plugin `@capacitor/local-notifications`).
- Diário de capturas por ponto (peixe, tamanho, isca, foto).
- Ver os pontos salvos num mapa offline.
- Previsão do tempo, quando houver internet.

### Ferramenta de ajuste
`ferramentas/ajustar_mare.py` gera `tabua` e `harmonico` a partir de um `.txt` (uma maré por linha).
A tábua usada para São Luís está em `ferramentas/tabua-sao-luis.txt`.

```bash
pip install numpy
python ferramentas/ajustar_mare.py ferramentas/tabua-sao-luis.txt --fuso -3 > mare.json
```
