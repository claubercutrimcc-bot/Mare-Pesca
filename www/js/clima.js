/* Vento, pressão, chuva e umidade — previsão da Open-Meteo (open-meteo.com).
 * Precisa de internet para atualizar; a última previsão fica guardada
 * no aparelho e é usada quando estiver sem sinal.
 * Licença: dados CC BY 4.0 (exige crédito "Open-Meteo.com").
 * O uso gratuito da API é só para fins NÃO comerciais — ver README. */
(function (P) {
  const URL_API = "https://api.open-meteo.com/v1/forecast";
  const VARS = "wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl";
  const VARS_H = VARS + ",precipitation_probability,precipitation,relative_humidity_2m";
  const VARS_C = VARS + ",precipitation,relative_humidity_2m";
  const VALIDADE = 60 * 60e3;          // atualiza no máximo 1x por hora
  const SETORES = ["N","NNE","NE","ENE","L","ESE","SE","SSE","S","SSO","SO","OSO","O","ONO","NO","NNO"];

  let dados = null, estado = "vazio", erroMsg = "";   // estado: vazio | carregando | ok | cache | erro

  const chave = r => "pesca-clima-" + r.id;
  const nos = kmh => kmh / 1.852;
  const setor = graus => SETORES[Math.round(((graus % 360) + 360) % 360 / 22.5) % 16];

  function converter(j) {
    const h = j.hourly;
    return {
      t: h.time.map(s => Date.parse(s + ":00Z")),   // sem timezone → horários em GMT
      vel: h.wind_speed_10m, dir: h.wind_direction_10m, raj: h.wind_gusts_10m, pres: h.pressure_msl,
      prob: h.precipitation_probability || [], chuva: h.precipitation || [], umid: h.relative_humidity_2m || [],
      atual: j.current ? { t: Date.parse(j.current.time + ":00Z"), vel: j.current.wind_speed_10m, dir: j.current.wind_direction_10m, raj: j.current.wind_gusts_10m, pres: j.current.pressure_msl,
                           chuva: j.current.precipitation, umid: j.current.relative_humidity_2m } : null,
      obtidoEm: Date.now()
    };
  }

  async function carregar(regiao, forcar) {
    const salvo = P.ler(chave(regiao), null);
    if (salvo && !dados) { dados = salvo; estado = "cache"; }
    const completo = dados && dados.umid && dados.umid.length;   // previsão antiga não tinha chuva/umidade
    if (!forcar && completo && Date.now() - dados.obtidoEm < VALIDADE) { estado = "ok"; return; }
    estado = dados ? estado : "carregando";
    try {
      const url = `${URL_API}?latitude=${regiao.lat}&longitude=${regiao.lon}&current=${VARS_C}&hourly=${VARS_H}&past_days=1&forecast_days=16`;
      const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15000);
      const resp = await fetch(url, { signal: ctrl.signal });
      clearTimeout(to);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      dados = converter(await resp.json());
      P.gravar(chave(regiao), dados);
      estado = "ok";
    } catch (e) {
      estado = dados ? "cache" : "erro";
      erroMsg = navigator.onLine === false ? "Sem internet." : "Não foi possível baixar a previsão agora.";
    }
  }
  function trocarRegiao(regiao) { dados = P.ler(chave(regiao), null); estado = dados ? "cache" : "vazio"; }

  // valor interpolado num instante
  function em(ms) {
    if (!dados) return null;
    const t = dados.t; if (ms < t[0] || ms > t[t.length - 1]) return null;
    let i = t.findIndex(x => x > ms); if (i <= 0) i = 1;
    const f = (ms - t[i - 1]) / (t[i] - t[i - 1]), L = (a, b) => a + (b - a) * f;
    // direção: interpola pelo menor ângulo
    let d0 = dados.dir[i - 1], d1 = dados.dir[i]; if (d1 - d0 > 180) d0 += 360; if (d0 - d1 > 180) d1 += 360;
    const umid = dados.umid && dados.umid.length ? L(dados.umid[i - 1], dados.umid[i]) : null;
    return { vel: L(dados.vel[i - 1], dados.vel[i]), raj: L(dados.raj[i - 1], dados.raj[i]), dir: (L(d0, d1) + 360) % 360, pres: L(dados.pres[i - 1], dados.pres[i]), umid };
  }
  function tendencia(ms) {
    // compara com 24 h antes: elimina o sobe-e-desce diário normal da pressão nos trópicos
    const a = em(ms), b = em(ms - 24 * P.H);
    if (!a || !b) return null;
    const d = a.pres - b.pres;
    return { delta: d, nome: d >= 2 ? "subindo" : d <= -2 ? "caindo" : "estável" };
  }
  function dia(ini) {
    if (!dados) return null;
    const idx = dados.t.map((t, i) => t >= ini && t < ini + P.D ? i : -1).filter(i => i >= 0);
    if (idx.length < 12) return null;
    const v = idx.map(i => dados.vel[i]), g = idx.map(i => dados.raj[i]), p = idx.map(i => dados.pres[i]);
    const cont = {}; idx.forEach(i => { const s = setor(dados.dir[i]); cont[s] = (cont[s] || 0) + dados.vel[i]; });
    const pred = Object.entries(cont).sort((a, b) => b[1] - a[1])[0][0];
    const temChuva = dados.prob && dados.prob.length, temUmid = dados.umid && dados.umid.length;
    const u = temUmid ? idx.map(i => dados.umid[i]) : [];
    return { idx, velMed: v.reduce((a, b) => a + b, 0) / v.length, velMax: Math.max(...v), rajMax: Math.max(...g), presMin: Math.min(...p), presMax: Math.max(...p), predominante: pred,
      chuvaMm: temChuva ? idx.reduce((a, i) => a + (dados.chuva[i] || 0), 0) : null,
      probMax: temChuva ? Math.max(...idx.map(i => dados.prob[i] || 0)) : null,
      horasChuva: temChuva ? idx.filter(i => (dados.chuva[i] || 0) >= 0.2).length : null,
      umidMin: temUmid ? Math.min(...u) : null, umidMax: temUmid ? Math.max(...u) : null,
      umidMed: temUmid ? u.reduce((a, b) => a + b, 0) / u.length : null };
  }
  // chuva nas próximas horas (a partir de agora)
  function proximas(ms, horas) {
    if (!dados || !dados.prob || !dados.prob.length) return null;
    const idx = dados.t.map((t, i) => t >= ms - P.H && t < ms + horas * P.H ? i : -1).filter(i => i >= 0);
    if (!idx.length) return null;
    return { probMax: Math.max(...idx.map(i => dados.prob[i] || 0)), mm: idx.reduce((a, i) => a + (dados.chuva[i] || 0), 0) };
  }

  /* ---------- interface ---------- */
  const seta = (graus, tam = 22) => // aponta para onde o vento VAI (de onde vem + 180°)
    `<svg class="seta" viewBox="0 0 24 24" width="${tam}" height="${tam}" style="transform:rotate(${(graus + 180) % 360}deg)"><path d="M12 3l6 16-6-4-6 4z" fill="currentColor"/></svg>`;
  const k = x => Math.round(x);
  function nivelVento(v) {
    if (v >= 30) return { cls: "bad", txt: "forte" };
    if (v >= 20) return { cls: "warn", txt: "moderado a forte" };
    if (v >= 10) return { cls: "", txt: "moderado" };
    return { cls: "good", txt: "fraco" };
  }

  function nivelChuva(prob, mm) {
    if (prob == null) return null;
    if (mm >= 10 || prob >= 80) return { cls: "bad", txt: mm >= 10 ? "chuva forte" : "chuva quase certa" };
    if (prob >= 50 || mm >= 2) return { cls: "warn", txt: "chuva provável" };
    if (prob >= 25) return { cls: "", txt: "pode chover" };
    return { cls: "good", txt: "sem chuva" };
  }
  const mmTxt = mm => mm < 0.1 ? "0 mm" : P.num(mm) + " mm";

  function renderHoje(ini, ehHoje, regiao) {
    const el = document.querySelector("#clima"); if (!el) return;
    const hm = ms => P.hm(ms, regiao);
    const rodape = () => {
      const quando = dados ? `atualizado ${P.isoDe(dados.obtidoEm, regiao) === P.hojeISO(regiao) ? "hoje" : "em " + P.isoDe(dados.obtidoEm, regiao).split("-").reverse().join("/")} às ${hm(dados.obtidoEm)}` : "";
      return `<p class="src">Previsão: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>${quando ? " · " + quando : ""}${estado === "cache" ? " · sem conexão, mostrando a última previsão" : ""}
        <button class="link-btn" id="climaAtualizar">Atualizar</button></p>`;
    };

    if (!dados) {
      el.innerHTML = estado === "carregando" || estado === "vazio"
        ? `<p class="src">Baixando a previsão do tempo…</p>`
        : `<p class="src">${erroMsg} A previsão do tempo (vento, chuva, umidade e pressão) precisa de internet na primeira vez; depois fica guardada no aparelho.</p>${rodape()}`;
      return;
    }
    const d = dia(ini);
    if (!d) {
      const fim = P.isoDe(dados.t[dados.t.length - 1] - P.H, regiao).split("-").reverse().join("/");
      el.innerHTML = `<p class="src">Sem previsão do tempo para esta data. A previsão vai até ${fim}.</p>${rodape()}`;
      return;
    }

    let topo;
    const agora = Date.now(), a = ehHoje ? em(agora) : null;
    const prox = a ? proximas(agora, 6) : null;
    let blocoChuva = "";
    if (d.probMax != null) {
      const ref = prox ? { prob: prox.probMax, mm: prox.mm } : { prob: d.probMax, mm: d.chuvaMm };
      const nc = nivelChuva(ref.prob, ref.mm);
      const umidAgora = a && a.umid != null ? a.umid : (dados.atual && ehHoje && dados.atual.umid != null ? dados.atual.umid : null);
      blocoChuva = `
        <div><div class="lbl">${prox ? "Chuva (próx. 6 h)" : "Chuva no dia"}</div>
          <div class="clima-val"><b class="mono">${k(ref.prob)}</b><span>% de chance</span></div>
          <div class="note">${prox ? `${mmTxt(prox.mm)} nas próximas 6 h · no dia: ${mmTxt(d.chuvaMm)}, até ${k(d.probMax)}%` : `${mmTxt(d.chuvaMm)} no dia${d.horasChuva ? ` · ~${d.horasChuva} h com chuva` : ""}`}</div>
          <span class="pill ${nc.cls}">${nc.txt}</span></div>
        <div><div class="lbl">Umidade</div>
          <div class="clima-val"><b class="mono">${k(umidAgora != null ? umidAgora : d.umidMed)}</b><span>%${umidAgora != null ? " agora" : " média"}</span></div>
          <div class="note">no dia: ${k(d.umidMin)}% a ${k(d.umidMax)}%</div></div>`;
    }
    if (a) {
      const n = nivelVento(a.vel), tend = tendencia(agora);
      topo = `<div class="clima-grid">
        <div><div class="lbl">Vento agora</div>
          <div class="clima-val">${seta(a.dir, 26)}<b class="mono">${k(a.vel)}</b><span>km/h</span></div>
          <div class="note">de ${setor(a.dir)} · ${k(nos(a.vel))} nós · rajadas ${k(a.raj)} km/h</div>
          <span class="pill ${n.cls}">${n.txt}</span></div>
        <div><div class="lbl">Pressão</div>
          <div class="clima-val"><b class="mono">${k(a.pres)}</b><span>hPa</span></div>
          <div class="note">${tend ? `${tend.nome} (${tend.delta > 0 ? "+" : ""}${P.num(tend.delta)} hPa em 24 h)` : ""}</div>
          ${tend ? `<span class="pill ${tend.nome === "caindo" ? "warn" : tend.nome === "subindo" ? "" : "good"}">${tend.nome}</span>` : ""}</div>${blocoChuva}
      </div>`;
    } else {
      const n = nivelVento(d.velMax);
      topo = `<div class="clima-grid">
        <div><div class="lbl">Vento no dia</div>
          <div class="clima-val"><b class="mono">${k(d.velMed)}</b><span>km/h médio</span></div>
          <div class="note">máx ${k(d.velMax)} km/h · rajadas até ${k(d.rajMax)} · predominante de ${d.predominante}</div>
          <span class="pill ${n.cls}">${n.txt}</span></div>
        <div><div class="lbl">Pressão</div>
          <div class="clima-val"><b class="mono sm">${k(d.presMin)}–${k(d.presMax)}</b><span>hPa</span></div>
          <div class="note">mínima e máxima do dia</div></div>${blocoChuva}
      </div>`;
    }

    const horas = d.idx.filter(i => P.local(dados.t[i], regiao).getUTCHours() % 3 === 0).map(i => {
      const atualH = ehHoje && Math.abs(dados.t[i] - agora) < 1.5 * P.H;
      return `<div class="hora ${atualH ? "on" : ""}"><small>${hm(dados.t[i])}</small>${seta(dados.dir[i], 18)}<b class="mono">${k(dados.vel[i])}</b><small>${setor(dados.dir[i])}</small><small class="mono">${k(dados.pres[i])}</small>${
        dados.prob && dados.prob.length ? `<small class="mono chuva${(dados.prob[i] || 0) >= 50 ? " alta" : ""}">🌧${k(dados.prob[i] || 0)}%</small><small class="mono">💧${k(dados.umid[i])}%</small>` : ""}</div>`;
    }).join("");

    const dicas = [];
    const ref = a || { vel: d.velMax };
    if (ref.vel >= 30) dicas.push("Vento forte: evite embarcada, caiaque e pedras expostas.");
    else if (ref.vel >= 20) dicas.push("Mar mexido: prefira pontos abrigados e chumbo mais pesado na praia.");
    const chuvaRef = prox ? prox.probMax : d.probMax, mmRef = prox ? prox.mm : d.chuvaMm;
    if (chuvaRef != null) {
      if (mmRef >= 10) dicas.push("Chuva forte prevista: leve capa, proteja a tralha e cuidado com raios — se trovejar, saia da água, das pedras e não fique com a vara para cima.");
      else if (chuvaRef >= 60) dicas.push("Boa chance de chuva: leve capa de chuva e saco estanque para celular e documentos.");
      if (d.chuvaMm >= 20) dicas.push("Muita chuva no dia: a água dos rios e estuários pode ficar barrenta e mais doce, o que muda o lugar do peixe.");
    }
    const tend = a ? tendencia(agora) : null;
    if (tend && tend.nome === "caindo") dicas.push("Pressão caindo: entre pescadores, costuma ser sinal de peixe mais ativo antes da mudança de tempo.");
    if (tend && tend.nome === "subindo") dicas.push("Pressão subindo depois de mau tempo: o peixe pode ficar mais lento por algumas horas.");

    el.innerHTML = topo +
      `<div class="horas" aria-label="Vento, pressão, chance de chuva e umidade a cada 3 horas">${horas}</div>
       <p class="src" style="margin-top:4px">A cada 3 h: a seta mostra para onde o vento sopra; as letras, de onde ele vem · km/h · hPa · 🌧 chance de chuva · 💧 umidade</p>` +
      (dicas.length ? `<div class="stack" style="margin-top:10px">${dicas.map(t => `<div class="item"><span>${t}</span></div>`).join("")}</div>` : "") +
      rodape();
  }

  function resumoSemana(ini) {
    const d = dia(ini); if (!d) return "";
    const n = nivelVento(d.velMax);
    const nc = nivelChuva(d.probMax, d.chuvaMm);
    return `<div class="vento-sem"><span class="pill ${n.cls}">💨 ${k(d.velMed)}–${k(d.velMax)} km/h ${d.predominante}</span>${
      nc ? ` <span class="pill ${nc.cls}">🌧 ${k(d.probMax)}% · ${mmTxt(d.chuvaMm)}</span> <span class="mono">💧${k(d.umidMed)}%</span>` : ""} <span class="mono">${k(d.presMin)}–${k(d.presMax)} hPa</span></div>`;
  }

  function contexto() {
    const a = em(Date.now()); if (!a) return null;
    const c = { vento: k(a.vel), ventoDir: setor(a.dir), pressao: k(a.pres) };
    if (a.umid != null) c.umidade = k(a.umid);
    return c;
  }

  P.Clima = { carregar, trocarRegiao, em, dia, tendencia, renderHoje, resumoSemana, contexto, get estado() { return estado; } };
})(window.PESCA);
