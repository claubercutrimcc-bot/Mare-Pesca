/* Interface do app: navegação por abas (hash), troca de data/região e renderização. */
(function (P) {
  const $ = s => document.querySelector(s);
  const { H, D, MESES, DIAS, pad, num } = P;

  const estado = {
    regiao: null, mare: null,
    data: null,               // "AAAA-MM-DD"
    aba: "hoje",
    filtroPeixe: "todos", filtroPonto: "todos"
  };
  const ABAS = ["hoje", "semana", "peixes", "pontos", "mais"];

  /* ---------- helpers ---------- */
  const R = () => estado.regiao;
  const hm = ms => P.hm(ms, R());
  function inicioSel() { const [y, m, d] = estado.data.split("-").map(Number); return { y, m, d, ini: P.inicioDia(y, m, d, R()) }; }
  function noPeriodo(m, d, de, ate) {
    const v = m * 100 + d, f = de[0] * 100 + de[1], t = ate[0] * 100 + ate[1];
    return f <= t ? (v >= f && v <= t) : (v >= f || v <= t);
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- HOJE ---------- */
  function renderHoje() {
    const r = R(), { y, m, d, ini } = inicioSel();
    const lua = P.Astro.lua(ini + 12 * H), sol = P.Astro.sol(ini, r);
    const ehHoje = estado.data === P.hojeISO(r), temMare = !!estado.mare;
    let info = { ex: [] }, tipo = { cls: "", nome: "" }, resumoAgua;
    $("#cardMare").hidden = !temMare; $("#cardRio").hidden = temMare;

    if (temMare) {
      info = estado.mare.dia(ini); tipo = estado.mare.tipo(info.amplitude);
      resumoAgua = `${tipo.nome.toLowerCase()}${isNaN(info.amplitude) ? "" : " (" + num(info.amplitude) + " m)"}`;
      $("#kpiMareLbl").textContent = "Maré";
      $("#mareTipo").innerHTML = `<span class="pill ${tipo.cls}" style="font-size:15px">${tipo.nome}</span>`;
      $("#mareAmp").textContent = isNaN(info.amplitude) ? "" : `amplitude ${num(info.amplitude)} m`;
      const f = info.fonte === "tabua" ? ["Tábua de previsão", ""] : info.fonte === "misto" ? ["Tábua + estimativa", "warn"] : ["Estimativa", "warn"];
      $("#fontePill").textContent = f[0]; $("#fontePill").className = "pill " + f[1];
      $("#fonteTxt").textContent = info.fonte === "tabua"
        ? `Fonte: ${r.mare.fonte}. Horário local (UTC${r.fusoHoras}).`
        : "Fora do período da tábua: estimativa por modelo harmônico (pode errar de 15 minutos a 1 hora). Confira a tábua oficial antes de sair.";
      $("#listaMare").innerHTML = info.ex.map(e => `<div class="tl ${e.tipo}"><small>${e.tipo === "H" ? "Preamar" : "Baixa-mar"}</small><b>${hm(e.t)}</b><small class="mono">${num(e.h, 2)} m</small></div>`).join("");
      desenharGrafico(ini, info, sol);
      const amp = P.ler("pesca-escala-ampliada", false);
      $("#btnEscala").textContent = amp ? "Escala: ampliada" : "Escala: real (0–7 m)";
      $("#btnEscala").classList.toggle("on", amp);
    } else {
      const fase = faseRio(r, m);
      resumoAgua = `${r.rio.nome} na ${fase.nome.toLowerCase()}`;
      $("#kpiMareLbl").textContent = "Rio";
      $("#mareTipo").innerHTML = `<span class="pill" style="font-size:15px">${fase.nome}</span>`;
      $("#mareAmp").textContent = `${r.rio.nome} · época típica`;
      renderRio(r, m);
    }

    $("#resumo").innerHTML = `<b>${ehHoje ? "Hoje · " : ""}${DIAS[P.local(ini + 12 * H, r).getUTCDay()]}, ${d} de ${MESES[m - 1]}</b> — ${resumoAgua}, lua ${lua.nome.toLowerCase()}.`;
    $("#luaSvg").innerHTML = P.Astro.luaSVG(lua);
    $("#luaNome").textContent = lua.nome;
    $("#luaNota").textContent = `${Math.round(lua.ilum * 100)}% iluminada · ${num(lua.idade)} dias`;
    $("#solHoras").innerHTML = `↑ ${hm(sol.nascer)}<br>↓ ${hm(sol.por)}`;
    P.Clima.renderHoje(ini, ehHoje, r);

    // janelas
    const w = [];
    for (const e of info.ex) {
      if (e.tipo === "H") w.push({ a: e.t - 2 * H, b: e.t + H, txt: "Fim da enchente → virada da preamar → começo da vazante. Melhor janela geral.", star: true });
      else w.push({ a: e.t - H, b: e.t + 1.5 * H, txt: "Virada da baixa-mar: boa em bocas de canal e de rio." });
    }
    w.push({ a: sol.nascer - 45 * 60e3, b: sol.nascer + 75 * 60e3, txt: "Amanhecer: predadores na superfície." });
    w.push({ a: sol.por - 75 * 60e3, b: sol.por + 45 * 60e3, txt: "Entardecer: atividade sobe com a luz baixa." });
    const agora = Date.now();
    $("#janelas").innerHTML = w.filter(x => x.b > ini && x.a < ini + D).sort((a, b) => a.a - b.a).map(x =>
      `<div class="item ${x.star ? "star" : ""}"><span class="t">${hm(Math.max(x.a, ini))}–${hm(Math.min(x.b, ini + D - 60e3))}</span><span>${x.txt}${agora >= x.a && agora <= x.b ? ' <span class="pill good">agora</span>' : ""}</span></div>`).join("");

    // avisos
    const av = r.defesos.filter(c => noPeriodo(m, d, c.de, c.ate)).map(c => `<div class="item bad"><span class="pill bad">defeso</span><span><b>${c.nome}</b> — ${c.nota}</span></div>`);
    if (temMare && tipo.cls === "warn") av.push(`<div class="item"><span class="pill warn">maré</span><span>Maré grande: correnteza mais forte e água avançando rápido em praias planas. Volte antes da metade da enchente.</span></div>`);
    for (const a of (r.alertas || []).filter(a => a.meses.includes(m))) av.push(`<div class="item"><span class="pill">${esc(a.tag)}</span><span>${esc(a.texto)}</span></div>`);
    $("#avisos").innerHTML = av.join("") || `<div class="item"><span class="pill good">ok</span><span>Nenhum defeso listado para esta data. Confira a planilha oficial.</span></div>`;
  }

  /* ---------- RIO (regiões sem maré) ---------- */
  function faseRio(r, m) { return r.rio.info[r.rio.fases[m - 1]]; }
  const COR_FASE = { enchente: "#7fb7d6", cheia: "#2f6f9f", vazante: "#e3b25c", seca: "#c9553d" };
  function renderRio(r, m) {
    const fase = faseRio(r, m);
    $("#rioTitulo").textContent = `Época do ${r.rio.nome}`;
    const faixa = r.rio.fases.map((f, i) => `<div class="mes-rio ${i + 1 === m ? "on" : ""}" style="background:${COR_FASE[f]}" title="${MESES[i]}: ${r.rio.info[f].nome}"><small>${MESES[i][0].toUpperCase()}</small></div>`).join("");
    const leg = Object.keys(COR_FASE).map(k => `<span><i style="background:${COR_FASE[k]}"></i>${r.rio.info[k].nome}</span>`).join("");
    $("#rio").innerHTML = `<div class="faixa-rio">${faixa}</div><div class="legend" style="margin-top:8px">${leg}</div>
      <div class="item star" style="margin-top:12px"><span><b>${fase.nome}</b> — ${esc(fase.desc)}<br>${esc(fase.dica)}</span></div>
      <p class="src">${esc(r.rio.nota)} Sem maré: o nível do rio muda ao longo do ano, não ao longo do dia.
      <a href="${r.rio.link.url}" target="_blank" rel="noopener">${esc(r.rio.link.titulo)} ↗</a></p>`;
  }

  function desenharGrafico(ini, info, sol) {
    const el = $("#grafico"), W = Math.max(320, Math.round(el.getBoundingClientRect().width || el.parentNode.clientWidth || 360)), Hh = Math.round(Math.min(300, Math.max(210, W * 0.55))), pl = 32, pr = 8, pt = 22, pb = 24, w = W - pl - pr, h = Hh - pt - pb;
    const fs = 12, step = W < 500 ? 6 : 3;
    const pts = []; let mn = Infinity, mx = -Infinity;
    for (let i = 0; i <= 288; i++) { const t = ini + i * 5 * 60e3, v = estado.mare.altura(t); pts.push([t, v]); mn = Math.min(mn, v); mx = Math.max(mx, v); }
    let passo;
    if (P.ler("pesca-escala-ampliada", false)) {
      // ampliada: escala fixa da região (igual em todos os dias), ajustada à maior maré da tábua
      const ev = estado.mare.tMin, hs = [];
      for (let t = estado.mare.tMin; t <= estado.mare.tMax; t += 3 * H) hs.push(estado.mare.altura(t));
      const rMin = Math.min(...hs, mn), rMax = Math.max(...hs, mx);
      passo = rMax - rMin > 3 ? 1 : rMax - rMin > 1.2 ? 0.5 : 0.25;
      mn = Math.floor(Math.min(rMin, 0) / passo) * passo; mx = Math.ceil((rMax + passo * 0.6) / passo) * passo;
    } else {
      // real: mesma escala para todas as regiões (0 a 7 m), para comparar de verdade
      passo = 1; mn = Math.min(0, Math.floor(mn)); mx = Math.max(7, Math.ceil(mx + 0.4));
    }
    const X = t => pl + (t - ini) / D * w, Y = v => pt + h - (v - mn) / (mx - mn) * h;
    let g = `<defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a8a8f" stop-opacity=".35"/><stop offset="1" stop-color="#1a8a8f" stop-opacity=".03"/></linearGradient></defs>`;
    g += `<rect x="${pl}" y="${pt}" width="${Math.max(0, X(sol.nascer) - pl)}" height="${h}" fill="#0b3a53" opacity=".07"/>`;
    g += `<rect x="${X(sol.por)}" y="${pt}" width="${Math.max(0, pl + w - X(sol.por))}" height="${h}" fill="#0b3a53" opacity=".07"/>`;
    for (let v = mn; v <= mx + 1e-9; v += passo) g += `<line x1="${pl}" x2="${pl + w}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3ebef"/><text x="${pl - 4}" y="${Y(v) + 4}" font-size="${fs - 1}" text-anchor="end" fill="#6b8296">${passo < 1 ? num(v, passo < 0.5 ? 2 : 1) : v}</text>`;
    for (let hr = 0; hr <= 24; hr += step) { const x = pl + hr / 24 * w; const an = hr === 0 ? "start" : hr === 24 ? "end" : "middle"; g += `<text x="${x}" y="${Hh - 6}" font-size="${fs}" text-anchor="${an}" fill="#6b8296">${pad(hr % 24)}h</text>`; }
    const linha = pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join("");
    g += `<path d="${linha} L${pl + w},${pt + h} L${pl},${pt + h} Z" fill="url(#gw)"/><path d="${linha}" fill="none" stroke="#0f5a78" stroke-width="2.5"/>`;
    for (const e of info.ex) {
      const x = X(e.t), y = Y(e.h);
      g += `<circle cx="${x}" cy="${y}" r="5" fill="${e.tipo === "H" ? "#0f5a78" : "#c9a86a"}" stroke="#fff" stroke-width="2.5"/>`;
      const ly = e.tipo === "H" || y + 22 > pt + h - 4 ? y - 12 : y + 22;
      g += `<text x="${x}" y="${ly}" font-size="${fs + 1}" font-weight="700" text-anchor="middle" fill="#0d2233">${hm(e.t)}</text>`;
    }
    const agora = Date.now();
    if (agora >= ini && agora < ini + D) {
      const x = X(agora), v = estado.mare.altura(agora), dir = estado.mare.altura(agora + 10 * 60e3) > v ? "enchendo" : "vazando";
      const anc = x > W - 150 ? "end" : "start", dx = anc === "end" ? -8 : 8;
      g += `<line x1="${x}" x2="${x}" y1="${pt}" y2="${pt + h}" stroke="#c9553d" stroke-dasharray="5 4" stroke-width="2"/><circle cx="${x}" cy="${Y(v)}" r="6.5" fill="#c9553d"/><text x="${x + dx}" y="${pt + 14}" text-anchor="${anc}" font-size="${fs}" fill="#c9553d" font-weight="700">agora ${num(v)} m · ${dir}</text>`;
    }
    el.setAttribute("viewBox", `0 0 ${W} ${Hh}`); el.innerHTML = g;
  }

  /* ---------- SEMANA ---------- */
  function renderSemana() {
    const r = R(), { ini } = inicioSel(), hoje = P.hojeISO(r);
    let html = "";
    for (let i = 0; i < 7; i++) {
      const st = ini + i * D, dt = P.local(st + 12 * H, r), lua = P.Astro.lua(st + 12 * H);
      const iso = P.isoDe(st, r);
      if (!estado.mare) {
        const fase = faseRio(r, dt.getUTCMonth() + 1);
        html += `<button class="dia ${iso === hoje ? "hoje" : ""}" data-iso="${iso}">
          <div class="d"><small>${DIAS[dt.getUTCDay()]}</small><b>${dt.getUTCDate()}</b><small>${MESES[dt.getUTCMonth()]}</small></div>
          <div class="m"><div><span class="pill">Rio: ${fase.nome}</span></div><div style="margin-top:6px">Lua ${lua.nome.toLowerCase()} · ${Math.round(lua.ilum * 100)}%</div>${P.Clima.resumoSemana(st)}</div>
          <div class="r"><svg viewBox="0 0 100 100" width="28" height="28" style="margin-left:auto">${P.Astro.luaSVG(lua)}</svg></div>
        </button>`;
        continue;
      }
      const info = estado.mare.dia(st), tipo = estado.mare.tipo(info.amplitude);
      const pre = info.ex.filter(e => e.tipo === "H").map(e => `<span class="mono">${hm(e.t)}</span>`).join(" · ");
      const bai = info.ex.filter(e => e.tipo === "L").map(e => `<span class="mono">${hm(e.t)}</span>`).join(" · ");
      html += `<button class="dia ${iso === hoje ? "hoje" : ""}" data-iso="${iso}">
        <div class="d"><small>${DIAS[dt.getUTCDay()]}</small><b>${dt.getUTCDate()}</b><small>${MESES[dt.getUTCMonth()]}</small></div>
        <div class="m"><div><span class="pill ${tipo.cls}">${tipo.nome}</span>${info.fonte !== "tabua" ? ' <span class="pill warn">estim.</span>' : ""}</div>
          <div style="margin-top:6px">▲ ${pre}</div><div>▼ ${bai}</div>${P.Clima.resumoSemana(st)}</div>
        <div class="r"><svg viewBox="0 0 100 100" width="28" height="28" style="margin-left:auto">${P.Astro.luaSVG(lua)}</svg><b>${isNaN(info.amplitude) ? "—" : num(info.amplitude) + "m"}</b></div>
      </button>`;
    }
    $("#semana").innerHTML = html;
  }

  /* ---------- PEIXES / PONTOS ---------- */
  function chips(el, opcoes, atual, aoEscolher) {
    el.innerHTML = opcoes.map(o => `<button class="chip ${o === atual ? "on" : ""}" data-v="${o}">${o[0].toUpperCase() + o.slice(1)}</button>`).join("");
    el.onclick = e => { const b = e.target.closest("button"); if (b) aoEscolher(b.dataset.v); };
  }
  const ORDEM_AMB = ["praia", "pedra", "estuário", "rio", "lago", "igarapé", "embarcada"];
  function opcoesDe(lista) {
    const s = new Set(); lista.forEach(x => x.forEach(v => s.add(v)));
    return ["todos"].concat(ORDEM_AMB.filter(v => s.has(v)), [...s].filter(v => !ORDEM_AMB.includes(v)));
  }
  function renderPeixes() {
    const ops = opcoesDe(R().especies.map(s => s.ambientes));
    if (!ops.includes(estado.filtroPeixe)) estado.filtroPeixe = "todos";
    chips($("#filtroPeixes"), ops, estado.filtroPeixe, v => { estado.filtroPeixe = v; renderPeixes(); });
    $("#peixes").innerHTML = R().especies.filter(s => estado.filtroPeixe === "todos" || s.ambientes.includes(estado.filtroPeixe)).map(s => `
      <details class="card sp"><summary>
        ${P.Fotos ? `<figure class="foto-peixe" data-t="${esc(P.Fotos.titulo(s))}"><img alt="Foto de ${esc(s.nome)}" decoding="async"><figcaption></figcaption></figure>` : ""}
        <h3>${esc(s.nome)}</h3><div class="sci">${esc(s.cientifico)}</div>
        <div class="tags">${s.ambientes.map(a => `<span class="pill">${a}</span>`).join("")}</div></summary>
        <dl class="info"><dt>Onde</dt><dd>${esc(s.onde)}</dd><dt>Iscas</dt><dd>${esc(s.iscas)}</dd><dt>Época</dt><dd>${esc(s.epoca)}</dd><dt>Dica</dt><dd>${esc(s.dica)}</dd></dl>
        <div class="acoes"><a class="btn-mapa" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(s.cientifico.split("/")[0].trim() + " " + s.nome.split("(")[0].trim())}" target="_blank" rel="noopener">Ver fotos ↗</a>
</div>
      </details>`).join("");
    if (P.Fotos) P.Fotos.montar($("#peixes"));
  }
  /* ---------- GUIA DO INICIANTE ---------- */
  function renderDicas() {
    const D2 = P.Dicas, tipo = R().mare ? "mar" : "rio";
    const mods = D2.modalidades.filter(m => m.onde.includes(tipo));
    const lista = arr => `<ul class="kit">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    $("#dicas").innerHTML =
      `<div class="card"><h3>Comece por aqui</h3><div class="stack" style="margin-top:10px">${D2.basico.map((b, i) =>
        `<div class="item"><span class="num">${i + 1}</span><span><b>${esc(b.t)}</b><br>${esc(b.d)}</span></div>`).join("")}</div></div>` +
      mods.map(m => `<details class="card modal ${m.alerta ? "alerta" : ""}"><summary><h3>${esc(m.nome)}</h3><p class="src" style="margin-top:4px">${esc(m.para)}</p></summary>
        <h4 class="sub">${m.alerta ? "O que pode" : "Material básico"}</h4>${lista(m.kit)}
        <h4 class="sub">${m.alerta ? "Alternativa" : "Montagem"}</h4><p class="txt">${esc(m.montagem)}</p>
        <h4 class="sub">Dicas</h4>${lista(m.dicas)}
        <h4 class="sub">${m.alerta ? "Atenção" : "Erros comuns"}</h4>${lista(m.erros)}</details>`).join("") +
      `<details class="card modal"><summary><h3>Nós essenciais</h3><p class="src" style="margin-top:4px">Três nós que resolvem quase toda pescaria.</p></summary>
        ${D2.nos.map(n => `<h4 class="sub">${esc(n.t)}</h4><p class="txt">${esc(n.d)}</p>`).join("")}
        <p class="src">Dica: procure vídeos curtos de cada nó e treine em casa antes da pescaria.</p></details>` +
      `<div class="card"><h3>Erros mais comuns</h3>${lista(D2.erros)}</div>` +
      `<p class="src">Medidas de vara, linha e chumbo são referências para começar. ${tipo === "rio" ? "Nesta região aparecem os tipos de pesca de água doce." : "Nas regiões de rio (Manaus, Barcelos) aparecem os tipos de pesca de água doce."}</p>`;
  }
  function segPeixes(s) {
    document.querySelectorAll("#segPeixes button").forEach(b => b.classList.toggle("on", b.dataset.s === s));
    $("#pane-especies").hidden = s !== "especies"; $("#pane-iniciante").hidden = s !== "iniciante";
    P.gravar("pesca-seg-peixes", s);
  }

  function renderPontos() {
    const r = R(), ops = opcoesDe(r.pontos.map(s => s.tipos));
    if (!ops.includes(estado.filtroPonto)) estado.filtroPonto = "todos";
    chips($("#filtroPontos"), ops, estado.filtroPonto, v => { estado.filtroPonto = v; renderPontos(); });
    $("#leadPontos").textContent = r.mare
      ? "Confira a maré antes de ir: praias, pedras e canais mudam bastante entre a baixa-mar e a preamar."
      : "No rio, o nível muda ao longo do ano: a mesma praia ou pedra pode estar seca ou submersa conforme a época.";
    $("#pontos").innerHTML = r.pontos.filter(s => estado.filtroPonto === "todos" || s.tipos.includes(estado.filtroPonto)).map(s => {
      const q = encodeURIComponent(`${s.nome.split(" — ")[0].replace(/\(.*?\)/g, "")} ${r.nome} ${r.uf}`);
      return `<div class="card spot"><h3>${esc(s.nome)}</h3>
        <div class="tags">${s.tipos.map(t => `<span class="pill">${t}</span>`).join("")}<span class="pill warn">${esc(s.acesso)}</span></div>
        <p>${esc(s.descricao)}</p><p><b style="color:var(--ink)">${r.mare ? "Maré" : "Melhor época"}:</b> ${esc(s.mare)}</p>
        <a class="btn-mapa" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">Abrir no mapa ↗</a></div>`;
    }).join("");
  }

  /* ---------- MAIS ---------- */
  function renderMais() {
    const r = R(), { m } = inicioSel();
    let g = `<div></div>` + MESES.map((x, i) => `<div class="h ${i + 1 === m ? "cur" : ""}">${x}</div>`).join("");
    const cls = { chuva: "R", vento: "W", defeso: "D" };
    for (const l of r.calendario) {
      g += `<div class="n">${esc(l.nome)}</div>` + l.meses.map(v => {
        if (l.tipo === "defeso" && v === 0.5) return `<div class="c" style="background:linear-gradient(90deg,#eef2f4 50%,transparent 50%),repeating-linear-gradient(45deg,#e7a08e,#e7a08e 4px,#f3cdc2 4px,#f3cdc2 8px)"></div>`;
        return `<div class="c ${l.tipo ? (v > 0 ? "lv" + cls[l.tipo] : "lv0") : "lv" + v}"></div>`;
      }).join("");
    }
    $("#meses").innerHTML = g;

    $("#regras").innerHTML = r.regras.map(x => `<div class="card rule"><h3>${esc(x.titulo)}</h3><p>${esc(x.texto)}</p></div>`).join("")
      + r.defesos.map(c => `<div class="card rule def"><h3>Defeso: ${esc(c.nome)}</h3><p><b>${c.de[1]}/${MESES[c.de[0] - 1]} a ${c.ate[1]}/${MESES[c.ate[0] - 1]}</b> — ${esc(c.nota)}</p></div>`).join("");

    const chave = "pesca-checklist-" + r.id, marc = P.ler(chave, {});
    $("#checklist").innerHTML = Object.entries(r.checklist).map(([grupo, itens], gi) =>
      `<div class="card"><h3>${esc(grupo)}</h3><ul class="check">${itens.map((t, i) => `<li data-id="${gi}-${i}" class="${marc[gi + "-" + i] ? "done" : ""}">${esc(t)}</li>`).join("")}</ul></div>`).join("")
      + `<button class="chip" id="limparCheck" style="align-self:flex-start">Desmarcar tudo</button>`;
    $("#checklist").onclick = e => {
      if (e.target.id === "limparCheck") { P.gravar(chave, {}); renderMais(); return; }
      const li = e.target.closest("li"); if (!li) return;
      li.classList.toggle("done"); const s = P.ler(chave, {}); s[li.dataset.id] = li.classList.contains("done"); P.gravar(chave, s);
    };

    $("#seguranca").textContent = r.seguranca;
    $("#links").innerHTML = r.links.map(l => `<a class="link" href="${l.url}" target="_blank" rel="noopener">${esc(l.titulo)}<small>${esc(l.desc)}</small></a>`).join("");
    const fmt = ms => P.isoDe(ms, r).split("-").reverse().join("/");
    $("#sobre").innerHTML = (estado.mare
      ? `<p><b>Maré:</b> tábua de ${esc(r.mare.fonte)} de ${fmt(estado.mare.tMin)} a ${fmt(estado.mare.tMax)}. Fora disso, estimativa por modelo harmônico ajustado à tábua.</p>`
      : `<p><b>Rio:</b> sem maré. As fases (enchente, cheia, vazante, seca) são a época típica do ${esc(r.rio.nome)}; o nível real varia a cada ano — confira o boletim do SGB.</p>`) + `
      <p><b>Vento e pressão:</b> previsão de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (dados CC BY 4.0), baixada quando há internet e guardada no aparelho.</p>
      <p><b>Lua e sol:</b> calculados no aparelho (aproximados).</p>
      <p><b>Regras:</b> compiladas em ${r.versaoDados.split("-").reverse().join("/")}. Não substituem as normas oficiais.</p>
      <p style="margin:0">Funciona sem internet depois de aberto a primeira vez.</p>`;
  }

  /* ---------- navegação ---------- */
  function irPara(aba) {
    if (!ABAS.includes(aba)) aba = "hoje";
    estado.aba = aba;
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("on", v.id === "v-" + aba));
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.dataset.v === aba));
    window.scrollTo(0, 0);
  }
  function rotear() { irPara((location.hash || "#hoje").slice(1)); }

  function textoData() {
    const r = R(), { m, d, ini } = inicioSel(), dt = P.local(ini + 12 * H, r);
    const rel = estado.data === P.hojeISO(r) ? "Hoje, " : "";
    $("#dataTexto").textContent = `${rel}${DIAS[dt.getUTCDay()]} ${d} ${MESES[m - 1]} ${dt.getUTCFullYear()}`;
    $("#dataSel").value = estado.data;
    $("#btnHoje").style.display = rel ? "none" : "";
  }
  function mudarData(iso) {
    if (!iso) return;
    estado.data = iso; textoData();
    renderHoje(); renderSemana(); renderMais();
  }
  function somarDias(n) {
    const { ini } = inicioSel(); mudarData(P.isoDe(ini + n * D, R()));
  }

  function definirRegiao(id) {
    const r = P.regioes[id] || Object.values(P.regioes)[0];
    estado.regiao = r; estado.mare = r.mare ? P.Mare.criar(r) : null;
    P.Clima.trocarRegiao(r);
    P.gravar("pesca-regiao", r.id);
    $("#regiaoNome").textContent = r.nome; $("#regiaoUf").textContent = r.uf;
    document.title = `Maré & Pesca — ${r.nome}`;
    if (!estado.data) estado.data = P.hojeISO(r);
    textoData(); renderHoje(); renderSemana(); renderPeixes(); renderDicas(); renderPontos(); renderMais();
    carregarClima();
  }
  async function carregarClima(forcar) {
    await P.Clima.carregar(R(), forcar);
    renderHoje(); renderSemana();
  }

  function abrirRegioes(abrir) {
    $("#sheet").hidden = $("#sheetBg").hidden = !abrir;
    if (!abrir) return;
    const grupos = ["Norte", "Nordeste", "Sudeste", "Sul"];
    const todas = Object.values(P.regioes);
    $("#listaRegioes").innerHTML = grupos.map(g => {
      const rs = todas.filter(r => (r.macro || "Outras") === g).sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
      return rs.length ? `<h4 class="grupo">${g}</h4>` + rs.map(r =>
        `<button class="opt ${r.id === R().id ? "on" : ""}" data-id="${r.id}">${esc(r.nome)} <span class="pill">${r.uf}${r.mare ? "" : " · rio"}</span></button>`).join("") : "";
    }).join("");
  }

  /* ---------- eventos ---------- */
  function ligar() {
    $("#diaAnt").onclick = () => somarDias(-1);
    $("#diaProx").onclick = () => somarDias(1);
    $("#btnHoje").onclick = () => mudarData(P.hojeISO(R()));
    $("#dataSel").onchange = e => mudarData(e.target.value);
    $("#regiaoBtn").onclick = () => abrirRegioes(true);
    $("#sheetBg").onclick = () => abrirRegioes(false);
    $("#listaRegioes").onclick = e => { const b = e.target.closest(".opt"); if (b) { definirRegiao(b.dataset.id); abrirRegioes(false); } };
    $("#semana").onclick = e => { const b = e.target.closest(".dia"); if (b) { mudarData(b.dataset.iso); location.hash = "#hoje"; } };
    window.addEventListener("hashchange", rotear);

    // deslizar para os lados na aba Hoje troca o dia
    // Não troca o dia quando o dedo começa numa faixa que rola para o lado (horas do vento,
    // filtros, meses do rio) nem no gráfico da maré. E o gesto precisa ser longo e bem horizontal.
    let x0 = null, y0 = null, t0 = 0;
    const v = $("#v-hoje");
    function rolaParaOLado(el) {
      for (; el && el !== v; el = el.parentElement) {
        if (el.id === "grafico" || el.matches(".horas, .chips, .scroll-x")) return true;
        const ox = getComputedStyle(el).overflowX;
        if ((ox === "auto" || ox === "scroll") && el.scrollWidth > el.clientWidth) return true;
      }
      return false;
    }
    v.addEventListener("touchstart", e => {
      if (e.touches.length !== 1 || rolaParaOLado(e.target)) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    v.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      const minimo = Math.max(110, window.innerWidth * 0.35);
      if (Math.abs(dx) > minimo && Math.abs(dx) > Math.abs(dy) * 2.5 && Date.now() - t0 < 700) somarDias(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
    v.addEventListener("touchcancel", () => { x0 = null; }, { passive: true });

    // atualiza o "agora" a cada 5 min e ao voltar para o app
    setInterval(() => { if (estado.data === P.hojeISO(R())) renderHoje(); }, 5 * 60e3);
    let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(renderHoje, 150); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { renderHoje(); carregarClima(); } });
    window.addEventListener("online", () => carregarClima());
    $("#segPeixes").onclick = e => { const b = e.target.closest("button"); if (b) segPeixes(b.dataset.s); };
    segPeixes(P.ler("pesca-seg-peixes", "especies"));
    $("#btnEscala").onclick = () => { P.gravar("pesca-escala-ampliada", !P.ler("pesca-escala-ampliada", false)); renderHoje(); };
    $("#clima").addEventListener("click", e => { if (e.target.id === "climaAtualizar") { e.target.textContent = "Atualizando…"; carregarClima(true); } });
  }

  /* ---------- offline (PWA) ---------- */
  function registrarSW() {
    try {
      if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
        navigator.serviceWorker.register("sw.js").catch(() => {});
    } catch (e) {}
  }

  /* ---------- início ---------- */
  ligar();
  definirRegiao(P.ler("pesca-regiao", "sao-luis"));
  rotear();
  registrarSW();
  P.app = { estado, mudarData, definirRegiao, irPara }; // útil para depurar no console
})(window.PESCA);
