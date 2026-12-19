/* Motor de maré: usa a tábua da região quando a data está coberta
 * e o modelo harmônico (ajustado à tábua) fora dela. */
(function (P) {
  const T0 = Date.parse("2026-01-01T00:00:00Z");

  function criar(regiao) {
    const cfg = regiao.mare, H = P.H, D = P.D;
    const eventos = cfg.tabua.split(";").map(s => {
      const y = 2000 + +s.slice(0, 2), mo = +s.slice(2, 4), d = +s.slice(4, 6), hh = +s.slice(6, 8), mi = +s.slice(8, 10);
      return { t: Date.UTC(y, mo - 1, d, hh, mi) - regiao.fusoHoras * H, tipo: s[10], h: parseFloat(s.slice(11)), fonte: "tabua" };
    });
    const tMin = eventos[0].t, tMax = eventos[eventos.length - 1].t;
    const naTabua = ms => ms >= tMin && ms <= tMax;

    function harm(ms) {
      const x = (ms - T0) / H, hm = cfg.harmonico; let h = hm.Z0;
      for (const [, w, a, b] of hm.c) { const r = w * Math.PI / 180 * x; h += a * Math.cos(r) + b * Math.sin(r); }
      return h;
    }

    // Pontes entre o modelo e a tábua: um extremo do modelo antes do início e outro
    // depois do fim, de tipo oposto ao vizinho da tábua, para a curva não "quebrar".
    function extremosModelo(t0, t1) {
      const out = [], passo = 60e3; let ant = harm(t0 - passo), cur = harm(t0);
      for (let t = t0; t < t1; t += passo) {
        const prox = harm(t + passo);
        if ((cur > ant && cur >= prox) || (cur < ant && cur <= prox)) out.push({ t, tipo: cur > ant ? "H" : "L", h: cur, fonte: "modelo" });
        ant = cur; cur = prox;
      }
      return out;
    }
    const antes = extremosModelo(tMin - 16 * H, tMin - 2 * H).filter(e => e.tipo !== eventos[0].tipo).pop();
    const depois = extremosModelo(tMax + 2 * H, tMax + 16 * H).filter(e => e.tipo !== eventos[eventos.length - 1].tipo)[0];
    const curva = [].concat(antes ? [antes] : [], eventos, depois ? [depois] : []);
    const cMin = curva[0].t, cMax = curva[curva.length - 1].t;

    function altura(ms) {
      if (ms >= cMin && ms <= cMax) {
        let i = curva.findIndex(e => e.t > ms);
        if (i === -1) i = curva.length - 1; else if (i === 0) i = 1; // ms == último/primeiro ponto
        const a = curva[i - 1], b = curva[i], f = (ms - a.t) / (b.t - a.t);
        return a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2;
      }
      return harm(ms);
    }

    function extremos(t0, t1) {
      if (naTabua(t0) && naTabua(t1)) return eventos.filter(e => e.t >= t0 && e.t < t1);
      const out = [], passo = 60e3; let ant = harm(t0 - passo), cur = harm(t0);
      for (let t = t0; t < t1; t += passo) {
        const prox = harm(t + passo);
        if ((cur > ant && cur >= prox) || (cur < ant && cur <= prox)) out.push({ t, tipo: cur > ant ? "H" : "L", h: cur, fonte: "modelo" });
        ant = cur; cur = prox;
      }
      const pontes = [antes, depois].filter(e => e && e.t >= t0 && e.t < t1);
      return out.filter(e => (e.t < tMin - 3 * H || e.t > tMax + 3 * H) && !pontes.some(p => Math.abs(p.t - e.t) < 3 * H))
        .concat(pontes, eventos.filter(e => e.t >= t0 && e.t < t1)).sort((a, b) => a.t - b.t);
    }

    function dia(inicio) {
      const ex = extremos(inicio, inicio + D);
      const hs = ex.filter(e => e.tipo === "H").map(e => e.h), ls = ex.filter(e => e.tipo === "L").map(e => e.h);
      const amplitude = hs.length && ls.length ? Math.max(...hs) - Math.min(...ls) : NaN;
      const fonte = ex.length && ex.every(e => e.fonte === "tabua") ? "tabua" : ex.some(e => e.fonte === "tabua") ? "misto" : "modelo";
      return { ex, amplitude, fonte };
    }

    function tipo(amplitude) {
      if (isNaN(amplitude)) return { nome: "—", cls: "", desc: "" };
      if (amplitude >= cfg.limiteMareGrande) return { nome: "Maré grande", cls: "warn", desc: "Sizígia: correnteza forte, água mais turva. Bom para predadores em pontos abrigados; difícil para pesca de fundo." };
      if (amplitude <= cfg.limiteMarePequena) return { nome: "Maré pequena", cls: "good", desc: "Quadratura: correnteza fraca. Melhor para embarcada e pesca de fundo." };
      return { nome: "Maré média", cls: "", desc: "Correnteza moderada — condição equilibrada para a maioria das pescarias." };
    }

    return { altura, extremos, dia, tipo, tMin, tMax, naTabua };
  }

  P.Mare = { criar };
})(window.PESCA);
