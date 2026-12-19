/* Meus pontos: o pescador salva os próprios pontos (GPS ou link do mapa).
 * Tudo fica no aparelho. A camada P.Armazem isola o armazenamento:
 * hoje usa localStorage; no Android pode ser trocada por @capacitor/preferences
 * ou SQLite sem mexer na interface. */
(function (P) {
  const $ = s => document.querySelector(s);
  const CHAVE = "pesca-meus-pontos";
  const TIPOS = ["praia", "pedra", "estuário", "embarcada", "rio"];
  const MARES = ["qualquer", "enchente", "preamar", "vazante", "baixa-mar"];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- armazenamento ---------- */
  P.Armazem = {
    listar() { const l = P.ler(CHAVE, []); return Array.isArray(l) ? l.map(higienizar).filter(Boolean) : []; },
    salvarTodos(lista) { P.gravar(CHAVE, lista); },
    salvar(p) {
      const l = this.listar(), i = l.findIndex(x => x.id === p.id);
      if (i >= 0) l[i] = p; else l.unshift(p);
      this.salvarTodos(l);
    },
    excluir(id) { this.salvarTodos(this.listar().filter(x => x.id !== id)); }
  };

  /* ---------- validação (dados importados não são confiáveis) ---------- */
  const txt = (v, max) => typeof v === "string" ? v.slice(0, max) : "";
  const numOk = (v, lim) => typeof v === "number" && isFinite(v) && Math.abs(v) <= lim ? v : null;
  function higienizar(p) {
    if (!p || typeof p !== "object") return null;
    const nome = txt(p.nome, 60).trim(); if (!nome) return null;
    const lat = numOk(p.lat, 90), lon = numOk(p.lon, 180), ok = lat !== null && lon !== null;
    const c = p.contexto && typeof p.contexto === "object" ? p.contexto : null;
    return {
      id: typeof p.id === "string" && /^[a-z0-9]{4,40}$/i.test(p.id) ? p.id : "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      nome, lat: ok ? lat : null, lon: ok ? lon : null,
      precisao: ok && numOk(p.precisao, 1e6) !== null ? Math.round(p.precisao) : null,
      tipos: Array.isArray(p.tipos) ? p.tipos.filter(t => TIPOS.includes(t)) : [],
      mare: MARES.includes(p.mare) ? p.mare : "qualquer",
      especies: txt(p.especies, 120), notas: txt(p.notas, 600), favorito: p.favorito === true,
      regiaoId: typeof p.regiaoId === "string" && /^[a-z0-9-]{1,40}$/.test(p.regiaoId) ? p.regiaoId : "",
      criadoEm: numOk(p.criadoEm, 1e14) || Date.now(), atualizadoEm: numOk(p.atualizadoEm, 1e14) || Date.now(),
      contexto: c ? {
        altura: numOk(c.altura, 20) ?? 0, enchendo: c.enchendo === true,
        tipoMare: txt(c.tipoMare, 20), faseRio: txt(c.faseRio, 20), lua: txt(c.lua, 24),
        vento: numOk(c.vento, 400), ventoDir: txt(c.ventoDir, 4), pressao: numOk(c.pressao, 1200), umidade: numOk(c.umidade, 100)
      } : null
    };
  }

  /* ---------- localização ---------- */
  function lerCoordenadas(txt) {
    if (!txt) return null;
    const s = decodeURIComponent(txt.trim());
    const pads = [/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /(-?\d{1,2}\.\d+)\s*[,; ]\s*(-?\d{1,3}\.\d+)/];
    for (const r of pads) {
      const m = s.match(r);
      if (m) { const lat = +m[1], lon = +m[2]; if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon }; }
    }
    return null;
  }
  async function pegarGPS() {
    const cap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Geolocation;
    if (cap) {
      const pos = await cap.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000 });
      return { lat: pos.coords.latitude, lon: pos.coords.longitude, precisao: pos.coords.accuracy };
    }
    if (!("geolocation" in navigator)) throw new Error("sem-gps");
    return new Promise((ok, erro) => navigator.geolocation.getCurrentPosition(
      p => ok({ lat: p.coords.latitude, lon: p.coords.longitude, precisao: p.coords.accuracy }),
      erro, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }));
  }
  const fmtCoord = c => `${c.lat.toFixed(5)}, ${c.lon.toFixed(5)}`;

  /* ---------- contexto do momento (maré e lua) ---------- */
  function contextoAgora() {
    const est = P.app && P.app.estado; if (!est || !est.regiao) return null;
    const agora = Date.now(), clima = (P.Clima && P.Clima.contexto()) || {};
    if (!est.mare) {
      const m = P.local(agora, est.regiao).getUTCMonth(), rio = est.regiao.rio;
      return Object.assign({ faseRio: rio ? rio.info[rio.fases[m]].nome : "", lua: P.Astro.lua(agora).nome }, clima);
    }
    const h = est.mare.altura(agora), sobe = est.mare.altura(agora + 10 * 60e3) > h;
    const ini = agora - ((agora + est.regiao.fusoHoras * P.H) % P.D);
    const dia = est.mare.dia(ini);
    return Object.assign({ altura: +h.toFixed(2), enchendo: sobe, tipoMare: est.mare.tipo(dia.amplitude).nome, lua: P.Astro.lua(agora).nome }, (P.Clima && P.Clima.contexto()) || {});
  }
  function dataHora(ms) {
    const d = new Date(ms);
    return `${P.pad(d.getDate())}/${P.pad(d.getMonth() + 1)}/${d.getFullYear()} ${P.pad(d.getHours())}:${P.pad(d.getMinutes())}`;
  }

  /* ---------- lista ---------- */
  let excluindo = null;
  function render() {
    const lista = P.Armazem.listar().sort((a, b) => (b.favorito - a.favorito) || (b.criadoEm - a.criadoEm));
    $("#qtdMeus").textContent = lista.length ? `(${lista.length})` : "";
    if (!lista.length) {
      $("#meusPontos").innerHTML = `<div class="card vazio"><h3>Nenhum ponto salvo ainda</h3>
        <p>Chegou num lugar bom? Toque em <b>Salvar ponto</b>: o app guarda a localização, a maré e a lua do momento.</p></div>`;
      return;
    }
    $("#meusPontos").innerHTML = lista.map(p => {
      const cx = p.contexto, agua = !cx ? "" : cx.tipoMare ? `maré ${cx.enchendo ? "enchendo" : "vazando"} ${P.num(cx.altura)} m · ${esc(cx.tipoMare.toLowerCase())} · ` : cx.faseRio ? `rio na ${esc(cx.faseRio.toLowerCase())} · ` : "";
      const ctx = cx ? `${agua}lua ${esc(cx.lua.toLowerCase())}${cx.vento != null ? ` · vento ${cx.vento} km/h ${esc(cx.ventoDir)} · ${cx.pressao} hPa${cx.umidade != null ? ` · umidade ${cx.umidade}%` : ""}` : ""}` : "";
      const regiao = P.regioes[p.regiaoId] ? P.regioes[p.regiaoId].nome : "";
      return `<div class="card spot meu" data-id="${p.id}">
        <div class="card-h"><h3>${esc(p.nome)}</h3></div>
        <div class="tags">${(p.tipos || []).map(t => `<span class="pill">${esc(t)}</span>`).join("")}${p.mare && p.mare !== "qualquer" ? `<span class="pill warn">melhor: ${esc(p.mare)}</span>` : ""}</div>
        ${p.especies ? `<p><b style="color:var(--ink)">Peixes:</b> ${esc(p.especies)}</p>` : ""}
        ${p.notas ? `<p>${esc(p.notas).replace(/\n/g, "<br>")}</p>` : ""}
        <p class="src">${p.lat != null ? `📍 ${fmtCoord(p)}${p.precisao ? ` (±${Math.round(p.precisao)} m)` : ""}` : "Sem localização"}${regiao ? " · " + esc(regiao) : ""}<br>
        Salvo em ${dataHora(p.criadoEm)}${ctx ? " · " + ctx : ""}</p>
        <div class="acoes">
          ${p.lat != null ? `<a class="btn-mapa" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}" target="_blank" rel="noopener">Mapa ↗</a>
          <a class="btn-mapa rota" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">Como chegar ↗</a>` : ""}
          <button class="btn-sec" data-acao="editar">Editar</button>
          <button class="btn-sec estrela ${p.favorito ? "on" : ""}" data-acao="fav" aria-label="Favorito">${p.favorito ? "★" : "☆"}</button>
          <button class="btn-sec perigo" data-acao="excluir">${excluindo === p.id ? "Confirmar exclusão" : "Excluir"}</button>
        </div></div>`;
    }).join("");
  }

  /* ---------- formulário ---------- */
  let editando = null, coordForm = null;
  function abrirForm(p) {
    editando = p ? p.id : null;
    coordForm = p && p.lat != null ? { lat: p.lat, lon: p.lon, precisao: p.precisao } : null;
    $("#fpTitulo").textContent = p ? "Editar ponto" : "Novo ponto";
    $("#fpNome").value = p ? p.nome : "";
    $("#fpCoord").value = coordForm ? fmtCoord(coordForm) : "";
    $("#fpEspecies").value = p ? p.especies || "" : "";
    $("#fpNotas").value = p ? p.notas || "" : "";
    $("#fpMare").innerHTML = MARES.map(m => `<option ${p && p.mare === m ? "selected" : ""}>${m}</option>`).join("");
    const tipos = p ? p.tipos || [] : [];
    $("#fpTipos").innerHTML = TIPOS.map(t => `<button type="button" class="chip ${tipos.includes(t) ? "on" : ""}" data-v="${t}">${t}</button>`).join("");
    $("#fpGpsStatus").textContent = coordForm ? "Localização definida." : "";
    $("#fpErro").textContent = "";
    $("#sheetPonto").hidden = $("#sheetPontoBg").hidden = false;
    if (!p) usarGPS(); // novo ponto: já tenta pegar a localização
  }
  function fecharForm() { $("#sheetPonto").hidden = $("#sheetPontoBg").hidden = true; }

  async function usarGPS() {
    const st = $("#fpGpsStatus");
    st.textContent = "Buscando sua localização…";
    try {
      coordForm = await pegarGPS();
      $("#fpCoord").value = fmtCoord(coordForm);
      st.textContent = `Localização pega pelo GPS (±${Math.round(coordForm.precisao || 0)} m).`;
    } catch (e) {
      st.textContent = "Não foi possível usar o GPS aqui. Cole as coordenadas ou um link do Google Maps no campo.";
    }
  }

  function salvarForm(ev) {
    ev.preventDefault();
    const nome = $("#fpNome").value.trim();
    if (!nome) { $("#fpErro").textContent = "Dê um nome para o ponto."; return; }
    const txt = $("#fpCoord").value.trim();
    let c = null;
    if (txt) {
      c = coordForm && txt === fmtCoord(coordForm) ? coordForm : lerCoordenadas(txt);
      if (!c) { $("#fpErro").textContent = "Não entendi a localização. Use \"-2.49500, -44.30550\" ou um link do Google Maps."; return; }
    }
    const antigo = editando ? P.Armazem.listar().find(x => x.id === editando) : null;
    const agora = Date.now();
    const p = {
      id: antigo ? antigo.id : "p" + agora.toString(36) + Math.random().toString(36).slice(2, 6),
      nome,
      lat: c ? +c.lat.toFixed(6) : null, lon: c ? +c.lon.toFixed(6) : null, precisao: c && c.precisao ? Math.round(c.precisao) : null,
      tipos: [...document.querySelectorAll("#fpTipos .chip.on")].map(b => b.dataset.v),
      mare: $("#fpMare").value,
      especies: $("#fpEspecies").value.trim(),
      notas: $("#fpNotas").value.trim(),
      favorito: antigo ? !!antigo.favorito : false,
      regiaoId: antigo ? antigo.regiaoId : P.app.estado.regiao.id,
      criadoEm: antigo ? antigo.criadoEm : agora,
      atualizadoEm: agora,
      contexto: antigo ? antigo.contexto : contextoAgora()
    };
    P.Armazem.salvar(p);
    fecharForm(); render();
  }

  /* ---------- backup ---------- */
  function exportar() {
    $("#bkTexto").value = JSON.stringify({ app: "mare-pesca", versao: 1, exportadoEm: new Date().toISOString(), pontos: P.Armazem.listar() });
    $("#bkStatus").textContent = "Copie o texto e guarde (WhatsApp, e-mail, bloco de notas).";
  }
  async function copiar() {
    const t = $("#bkTexto"); if (!t.value) exportar();
    try { await navigator.clipboard.writeText(t.value); $("#bkStatus").textContent = "Copiado!"; }
    catch (e) { t.select(); $("#bkStatus").textContent = "Texto selecionado — use Copiar do teclado."; }
  }
  function importar() {
    try {
      const d = JSON.parse($("#bkTexto").value), novos = Array.isArray(d) ? d : d.pontos;
      if (!Array.isArray(novos)) throw 0;
      const l = P.Armazem.listar(), ids = new Set(l.map(x => x.id));
      let n = 0;
      if (novos.length > 2000) throw 0;
      for (const bruto of novos) { const p = higienizar(bruto); if (p && !ids.has(p.id)) { l.push(p); ids.add(p.id); n++; } }
      P.Armazem.salvarTodos(l.sort((a, b) => b.criadoEm - a.criadoEm));
      $("#bkStatus").textContent = `${n} ponto(s) importado(s).`; render();
    } catch (e) { $("#bkStatus").textContent = "Texto inválido. Cole exatamente o que foi exportado."; }
  }

  /* ---------- abas Meus / Conhecidos ---------- */
  function segmento(s) {
    document.querySelectorAll("#segPontos button").forEach(b => b.classList.toggle("on", b.dataset.s === s));
    $("#pane-meus").hidden = s !== "meus"; $("#pane-conhecidos").hidden = s !== "conhecidos";
    P.gravar("pesca-seg-pontos", s);
  }

  /* ---------- eventos ---------- */
  $("#segPontos").onclick = e => { const b = e.target.closest("button"); if (b) segmento(b.dataset.s); };
  $("#addPonto").onclick = () => abrirForm(null);
  $("#fpGps").onclick = usarGPS;
  $("#fpCancelar").onclick = fecharForm;
  $("#sheetPontoBg").onclick = fecharForm;
  $("#formPonto").onsubmit = salvarForm;
  $("#fpTipos").onclick = e => { const b = e.target.closest(".chip"); if (b) b.classList.toggle("on"); };
  $("#fpCoord").oninput = () => { coordForm = null; };
  $("#meusPontos").onclick = e => {
    const b = e.target.closest("button[data-acao]"); if (!b) return;
    const id = b.closest("[data-id]").dataset.id, p = P.Armazem.listar().find(x => x.id === id);
    if (b.dataset.acao === "editar") abrirForm(p);
    else if (b.dataset.acao === "fav") { p.favorito = !p.favorito; P.Armazem.salvar(p); render(); }
    else if (b.dataset.acao === "excluir") {
      if (excluindo === id) { P.Armazem.excluir(id); excluindo = null; }
      else { excluindo = id; setTimeout(() => { if (excluindo === id) { excluindo = null; render(); } }, 4000); }
      render();
    }
  };
  $("#bkExportar").onclick = exportar;
  $("#bkCopiar").onclick = copiar;
  $("#bkImportar").onclick = importar;

  segmento(P.ler("pesca-seg-pontos", P.Armazem.listar().length ? "meus" : "conhecidos"));
  render();
  P.MeusPontos = { render, lerCoordenadas };
})(window.PESCA);
