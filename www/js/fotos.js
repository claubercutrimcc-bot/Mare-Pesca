/* Fotos reais dos peixes — iNaturalist e Wikimedia Commons.
 * Ordem: foto principal do táxon no iNaturalist → foto oficial da espécie no Wikidata (P18) → imagem principal da Wikipédia em inglês →
 * busca de FOTO da espécie no Commons. Gravuras, desenhos, pinturas antigas e fotos de comida são recusadas
 * (pelas categorias, autor e data da imagem). Sem foto real → o card fica só com "Ver fotos".
 * Precisa de internet na primeira vez; depois o endereço/crédito fica no localStorage e a foto
 * no cache do aparelho. Crédito do autor e licença aparecem embaixo de cada foto (exigência das licenças). */
(function (P) {
  // nome científico do card → página da Wikipédia com a foto (espécie mais representativa)
  const MAPA = {
    "Centropomus spp.": "Centropomus undecimalis",
    "Centropomus undecimalis / parallelus": "Centropomus undecimalis",
    "Centropomus pectinatus / ensiferus": "Centropomus pectinatus",
    "Seriola spp.": "Seriola dumerili",
    "Caranx spp.": "Caranx hippos",
    "Cynoscion spp.": "Cynoscion acoupa",
    "Cynoscion virescens / Micropogonias furnieri": "Cynoscion virescens",
    "Diplodus/Anisotremus spp.": "Diplodus argenteus",
    "Doryteuthis spp.": "Doryteuthis plei",
    "Trachinotus spp.": "Trachinotus carolinus",
    "Trachinotus carolinus, T. goodei e T. marginatus (Carangidae)": "Trachinotus carolinus",
    "Trachinotus carolinus, T. goodei e T. falcatus (sernambiguara) (Carangidae)": "Trachinotus carolinus",
    "Trachinotus cayennensis, T. carolinus e T. falcatus (Carangidae)": "Trachinotus carolinus",
    "Sphoeroides testudineus, S. greeleyi, Lagocephalus laevigatus (Tetraodontidae)": "Sphoeroides testudineus",
    "Sphoeroides testudineus, Lagocephalus laevigatus e baiacu-de-espinho (Diodontidae)": "Sphoeroides testudineus",
    "Colomesus (Sphoeroides) psittacus, Sphoeroides testudineus, Lagocephalus laevigatus (Tetraodontidae)": "Colomesus psittacus",
    "Cichla spp.": "Cichla ocellaris",
    "Phractocephalus hemioliopterus e outros": "Phractocephalus hemioliopterus",
    "Diapterus/Eugerres spp.": "Diapterus rhombeus",
    "Menticirrhus spp.": "Menticirrhus americanus",
    // bagres: uritinga, bandeirado e cangatá (Norte/Nordeste), bagre-branco (Sul/Sudeste) e o bagre-do-mar mais fotografado
    "Ariidae": "Sciades proops|Bagre bagre|Aspistor quadriscutis|Genidens barbus|Bagre marinus|Ariopsis felis",
    "Mugil spp.": "Mugil curema",
    "Lutjanus spp.": "Lutjanus analis",
    "Paralichthys spp.": "Paralichthys",
    "Haemulon spp.": "Haemulon plumierii",
    "Batrachoides surinamensis / Amphichthys cryptocentrus (Batrachoididae)": "Batrachoides surinamensis",
    "Semaprochilodus spp.": "Semaprochilodus insignis",
    "Scomberomorus spp.": "Scomberomorus cavalla",
    "Conodon nobilis / Pomadasys spp. (Haemulidae)": "Conodon nobilis",
    "Cathorops spixii / Cathorops spp. (Ariidae)": "Cathorops spixii",
    "Oligoplites spp. — O. saurus, O. palometa, O. saliens (Carangidae)": "Oligoplites saurus"
  };

  // lista de nomes para tentar, em ordem: espécie escolhida → outras espécies citadas no card → gênero(s) → família
  function candidatos(s) {
    const lista = [], add = x => { x = x && x.trim(); if (x && !lista.includes(x)) lista.push(x); };
    (MAPA[s.cientifico] || "").split("|").forEach(add);   // pode ter várias espécies, em ordem
    const txt = s.cientifico.replace(/[()]/g, " ");
    let genero = null;
    // "Gênero espécie", "T. espécie" (abreviado) e "/ espécie" (mesmo gênero)
    for (const m of txt.matchAll(/(?:\b([A-Z][a-z]+|[A-Z]\.)\s+([a-z]{3,})\b)|(?:\/\s*([a-z]{4,})\b)/g)) {
      let g = m[1], e = m[2];
      if (m[3]) { g = genero; e = m[3]; }
      else if (g.endsWith(".")) g = genero; else genero = g;
      if (!g || e === "spp" || e === "sp" || e === "outros") continue;
      add(g + " " + e);
    }
    for (const m of txt.matchAll(/\b([A-Z][a-z]{3,})\b/g)) if (!/idae$/.test(m[1])) add(m[1]);   // gêneros
    for (const m of txt.matchAll(/\b([A-Z][a-z]+idae)\b/g)) add(m[1]);                             // família
    return lista;
  }
  function titulo(s) { return candidatos(s).join("|"); }

  const CHAVE = "pesca-fotos-v9";   // v8 aceitava foto de bicho morto/esqueleto nos registros
  const cache = P.ler(CHAVE, {}) || {};
  const RUINS = "pesca-fotos-ruins";
  const ruins = new Set(P.ler(RUINS, []) || []);   // endereços de imagem que não baixaram: não usar de novo
  const pendentes = {};

  // texto puro: DOMParser cria um documento inerte (não carrega imagens nem roda scripts)
  const semTags = html => {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    doc.querySelectorAll("script,style").forEach(n => n.remove());
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  };
  const ENC = x => encodeURIComponent(String(x).replace(/ /g, "_"));

  async function json(url) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (r.status === 429 || r.status >= 500) throw new Error("tente depois");   // muitos pedidos / servidor fora
      return r.ok ? await r.json() : null;
    }
    finally { clearTimeout(to); }
  }

  // não é foto do peixe: mapas, vetores, logos, avisos de "sem imagem"
  const RUIM = /\.svg$|\.tiff?$|\.gif$|(^|[ _(-])(maps?|mapa|range)([ _).-]|$)|distribu|replace|sem[ _]imagem|sem[ _]foto|no[ _-]?image|noimage|placeholder|silhou|logo|commons-emblem|question|imagem[ _]n/i;
  // gravura, desenho ou pintura (pranchas de livros de naturalistas)
  const DESENHO = /illustrat|ilustra|drawing|drawn|desenho|lithograph|litograf|engrav|gravura|\bplates? \d|prancha|painting|pintura|watercolou?r|aquarel|biodiversity heritage|\bBHL\b|histoire naturelle|natural history of|fishes in art|scientific illustration|iconograph|clip ?art|line art|sketch|book scan|scanned|woodcut|etching/i;
  // autores de pranchas antigas: só vale no campo "autor" (os mesmos nomes aparecem no nome científico das espécies)
  const AUTOR_ANTIGO = /\bbloch\b|cuvier|valenciennes|lac[eé]p[eè]de|buffon|marcgrav|goode\b|jordan\b|evermann|tarleton|bashford|denton|gaimard|castelnau|steindachner|agassiz|g[üu]nther|walbaum|linnaeus|linn[eé]/i;
  // comida (prato pronto, peixe frito/assado, filé) — tem que aparecer o peixe inteiro
  const COMIDA = /\bas food\b|\bfood\b|\bdish(es)?\b|cuisine|culin|cook|fried|grill|roast|baked|smoked|meal|restaurant|recipe|ceviche|moqueca|peixada|comida|prato|frit[oa]|assad[oa]|grelhad|cozid|defumad|receita|caldeirada|fillet|fil[eé]s? de |filé|sashimi|sushi|soup|sopa|stew|plate of|on a plate|lunch|dinner|almo[cç]o|jantar|petisco/i;
  const IIPROP = "prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=500&iiextmetadatafilter=Categories|ImageDescription|ObjectName|Artist|Credit|DateTimeOriginal|LicenseShortName";

  function avaliar(pagina) {
    const ii = pagina && pagina.imageinfo && pagina.imageinfo[0];
    if (!ii || !ii.thumburl) return null;
    const m = ii.extmetadata || {}, v = k => semTags(m[k] && m[k].value);
    const texto = [String(pagina.title).replace(/^File:/i, ""), v("Categories"), v("ImageDescription"), v("ObjectName"), v("Artist"), v("Credit")].join(" | ");
    const ano = (v("DateTimeOriginal").match(/\b(1[5-9]\d\d|20\d\d)\b/) || [])[1];
    const arquivo = pagina.title.replace(/^File:/, "");
    return { ok: !DESENHO.test(texto) && !COMIDA.test(texto) && !AUTOR_ANTIGO.test(v("Artist")) && !(ano && +ano < 1960) && !RUIM.test(arquivo), texto,
      src: ii.thumburl, pagina: ii.descriptionurl || "https://commons.wikimedia.org/wiki/File:" + ENC(arquivo),
      autor: v("Artist").slice(0, 80), licenca: v("LicenseShortName").slice(0, 40) };
  }

  async function conferir(arquivo) {
    const j = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&${IIPROP}&titles=${ENC("File:" + arquivo)}`);
    const r = avaliar(j && j.query && j.query.pages && Object.values(j.query.pages)[0]);
    return r && r.ok ? r : null;
  }

  async function procurarFoto(t) {
    const busca = `"${t}" filemime:image/jpeg -illustration -drawing -plate -lithograph -food -dish -cuisine -fried -grilled`;
    const j = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=${encodeURIComponent(busca)}&${IIPROP}`);
    const pags = j && j.query && j.query.pages ? Object.values(j.query.pages).sort((a, b) => (a.index || 0) - (b.index || 0)) : [];
    const nome = t.toLowerCase(), genero = nome.split(" ")[0];
    const bons = pags.map(avaliar).filter(r => r && r.ok);
    // prefere fotos que estão na categoria da própria espécie; depois, que citam o gênero
    return bons.find(r => r.texto.toLowerCase().includes(nome)) || bons.find(r => r.texto.toLowerCase().includes(genero)) || null;
  }

  // iNaturalist: foto principal do táxon, escolhida pela comunidade (peixe real, vivo ou recém-pescado).
  // Só licenças livres; "NC" (não comercial) serve enquanto o app for gratuito — ver ACEITA_NC.
  const ACEITA_NC = true;
  const LIC_OK = ACEITA_NC ? /^(cc0|cc-by|cc-by-sa|cc-by-nc|cc-by-nc-sa)$/ : /^(cc0|cc-by|cc-by-sa)$/;
  let proxINat = 0;   // o iNaturalist pede no máximo ~1 pedido por segundo
  async function vezINat() { const agora = Date.now(), t = Math.max(agora, proxINat); proxINat = t + 1100; if (t > agora) await new Promise(r => setTimeout(r, t - agora)); }
  const fotoINat = (f, extra) => {
    const autor = String(f.attribution || "").replace(/,?\s*(some|no) rights reserved.*$/i, "").replace(/^\(c\)\s*/i, "© ").slice(0, 80);
    const url = String(f.medium_url || f.url || "").replace(/\/(square|thumb|small|original|large)\.(jpe?g|png)/i, "/medium.$2");
    return Object.assign({ src: url, autor, licenca: f.license_code.toUpperCase().replace(/^CC-/, "CC "), fonte: "iNaturalist" }, extra);
  };
  const livre = f => f && (f.medium_url || f.url) && f.license_code && LIC_OK.test(f.license_code);

  const taxons = {};   // nome → táxon do iNaturalist (para não perguntar duas vezes)
  async function taxon(t) {
    if (t in taxons) return taxons[t];
    await vezINat();
    const j = await json(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(t)}&per_page=10&is_active=true`);
    return (taxons[t] = ((j && j.results) || []).find(x => x.name && x.name.toLowerCase() === t.toLowerCase()) || null);
  }
  // registro marcado como bicho morto (17→19) ou osso/esqueleto (22→27): não serve de foto
  const morto = ob => (ob.annotations || []).some(a => (a.controlled_attribute_id === 17 && a.controlled_value_id === 19) || (a.controlled_attribute_id === 22 && a.controlled_value_id === 27));

  // modo "curada": foto principal + galeria (escolhidas pela comunidade)
  // modo "registros": registros confirmados por especialistas, de preferência com o peixe vivo
  async function iNaturalist(t, modo = "tudo") {
    const tx = await taxon(t);
    if (!tx) return null;
    const pagina = "https://www.inaturalist.org/taxa/" + encodeURIComponent(tx.id);
    if (modo !== "registros") {
      if (livre(tx.default_photo)) return fotoINat(tx.default_photo, { pagina });
      await vezINat();
      const d = await json(`https://api.inaturalist.org/v1/taxa/${encodeURIComponent(tx.id)}`);
      const galeria = ((d && d.results && d.results[0] && d.results[0].taxon_photos) || []).map(x => x.photo);
      const g = galeria.find(livre);
      if (g) return fotoINat(g, { pagina });
      if (modo === "curada") return null;
    }
    const lic = ACEITA_NC ? "cc0,cc-by,cc-by-sa,cc-by-nc,cc-by-nc-sa" : "cc0,cc-by,cc-by-sa";
    const base = `https://api.inaturalist.org/v1/observations?taxon_id=${encodeURIComponent(tx.id)}&quality_grade=research&photo_license=${lic}&photos=true&order_by=votes&per_page=15`;
    for (const filtro of ["&term_id=17&term_value_id=18", ""]) {     // 1º só os marcados como vivos; depois os demais
      await vezINat();
      const o = await json(base + filtro);
      for (const ob of (o && o.results) || []) {
        if (morto(ob)) continue;
        const f = (ob.photos || []).find(livre);
        if (f && !ruins.has(fotoINat(f, {}).src)) return fotoINat(f, { pagina: "https://www.inaturalist.org/observations/" + encodeURIComponent(ob.id) });
      }
    }
    return null;
  }

  async function buscar(chave) {
    const nomes = chave.split("|");
    const lista = Object.values(MAPA).find(v => v.split("|")[0] === nomes[0]);
    const certas = lista ? lista.split("|") : [nomes[0]];          // espécies que valem como "a certa"
    let falhou = false;
    const tenta = async (fonte, n) => {
      try { const r = await fonte(n); if (r && !ruins.has(r.src)) return Object.assign(r, { usado: n }); } catch (e) { falhou = true; }
      return null;
    };
    let r;
    // 1) fotos escolhidas pela comunidade, de todas as espécies certas
    for (const n of certas) if ((r = await tenta(x => iNaturalist(x, "curada"), n))) return r;
    // 2) registros confirmados e Wikimedia, das espécies certas
    for (const n of certas) {
      if ((r = await tenta(x => iNaturalist(x, "registros"), n))) return r;
      if ((r = await tenta(buscarWikimedia, n))) return r;
    }
    // erro temporário nas espécies certas: não troca por outro peixe agora, tenta de novo depois
    if (falhou) throw new Error("rede");
    // 3) gênero e família
    for (const n of nomes.filter(x => !certas.includes(x))) {
      if ((r = await tenta(x => iNaturalist(x, "tudo"), n))) return r;
      if ((r = await tenta(buscarWikimedia, n))) return r;
    }
    if (falhou) throw new Error("rede");
    return null;
  }

  async function buscarWikimedia(t) {
    let falhouRede = false;
    const vistos = new Set();
    for (const wiki of ["en", "pt"]) {
      try {
        const j = await json(`https://${wiki}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageprops|pageimages&ppprop=wikibase_item&piprop=name&pilicense=free&titles=${ENC(t)}`);
        const pag = j && j.query && j.query.pages && Object.values(j.query.pages)[0];
        if (!pag || pag.missing !== undefined) continue;
        const candidatos = [];
        const qid = pag.pageprops && pag.pageprops.wikibase_item;
        if (qid) {
          const w = await json(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&entity=${qid}&property=P18`);
          ((w && w.claims && w.claims.P18) || []).forEach(x => { const v = x.mainsnak && x.mainsnak.datavalue && x.mainsnak.datavalue.value; if (v) candidatos.push(v); });
        }
        if (wiki === "en" && pag.pageimage) candidatos.push(pag.pageimage.replace(/_/g, " "));
        for (const c of candidatos) {
          if (vistos.has(c) || RUIM.test(c)) continue;
          vistos.add(c);
          const r = await conferir(c);
          if (r) return r;
        }
      } catch (e) { falhouRede = true; }
    }
    try { const r = await procurarFoto(t); if (r) return r; } catch (e) { falhouRede = true; }
    if (falhouRede) throw new Error("rede");
    return null;
  }

  const SEM_FOTO_DIAS = 7;
  let ativos = 0; const fila = [];
  function naFila(fn) {
    return new Promise((ok, erro) => {
      const rodar = () => { ativos++; fn().then(ok, erro).finally(() => { ativos--; if (fila.length) fila.shift()(); }); };
      ativos < 2 ? rodar() : fila.push(rodar);
    });
  }
  function resolver(t) {
    const c = cache[t];
    if (c && !c.nenhuma) return Promise.resolve(c);
    if (c && c.nenhuma && Date.now() - c.em < SEM_FOTO_DIAS * 864e5) return Promise.resolve(null);
    if (!pendentes[t]) pendentes[t] = naFila(() => buscar(t)).then(r => {
        cache[t] = r ? { src: r.src, pagina: r.pagina, autor: r.autor, licenca: r.licenca, fonte: r.fonte || "Wikimedia Commons", usado: r.usado } : { nenhuma: true, em: Date.now() };
        P.gravar(CHAVE, cache); return r ? cache[t] : null;
      }).catch(() => null).finally(() => { delete pendentes[t]; });
    return pendentes[t];
  }

  function preencher(fig) {
    const t = fig.dataset.t;
    resolver(t).then(r => {
      if (!r) {
        if (cache[t] && cache[t].nenhuma) { fig.remove(); return; }
        // falha temporária (sem internet, muitos pedidos): esconde e tenta de novo em 40 s
        fig.hidden = true;
        setTimeout(() => { if (fig.isConnected) preencher(fig); }, 40000);
        return;
      }
      fig.hidden = false;
      const img = fig.querySelector("img");
      img.onerror = () => {
        // a imagem não baixou: marca como ruim, esquece o resultado e procura a próxima foto da lista
        ruins.add(r.src); P.gravar(RUINS, [...ruins].slice(-200));
        delete cache[t]; P.gravar(CHAVE, cache);
        fig.tentativas = (fig.tentativas || 0) + 1;
        if (fig.tentativas > 4) { fig.remove(); return; }
        img.removeAttribute("src"); fig.classList.remove("ok");
        preencher(fig);
      };
      img.onload = () => fig.classList.add("ok");
      img.src = r.src;
      const cap = fig.querySelector("figcaption"), a = document.createElement("a");
      a.href = r.pagina; a.target = "_blank"; a.rel = "noopener";
      const principal = t.split("|")[0];
      const lista = Object.values(MAPA).find(v => v.split("|")[0] === principal);   // card com várias espécies certas
      const certas = lista ? lista.split("|") : [principal];
      const parecida = r.usado && !certas.includes(r.usado) ? (/\s/.test(r.usado) ? `Foto de espécie parecida (${r.usado})` : `Foto de outro peixe do grupo ${r.usado}`) : "";
      a.textContent = (parecida ? parecida + " · " : "") + "Foto: " + [r.autor, r.licenca].filter(Boolean).join(" · ") + (r.autor || r.licenca ? " · " : "") + (r.fonte || "Wikimedia Commons");
      cap.textContent = ""; cap.appendChild(a);
      // o link do crédito não deve abrir/fechar o card
      a.addEventListener("click", ev => ev.stopPropagation());
    });
  }

  let obs = null;
  function montar(raiz) {
    const figs = raiz.querySelectorAll("figure.foto-peixe:not([data-ok])");
    figs.forEach(f => f.setAttribute("data-ok", "1"));
    if (!("IntersectionObserver" in window)) { figs.forEach(preencher); return; }
    if (!obs) obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { obs.unobserve(e.target); preencher(e.target); } }), { rootMargin: "300px" });
    figs.forEach(f => obs.observe(f));
  }

  P.Fotos = { titulo, candidatos, montar };
})(window.PESCA);
