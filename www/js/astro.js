/* Lua e sol — cálculos aproximados, feitos no aparelho (sem internet). */
(function (P) {
  const SIN = 29.530588853;

  function lua(ms) {
    const ref = Date.UTC(2000, 0, 6, 18, 14);
    let idade = ((ms - ref) / P.D) % SIN; if (idade < 0) idade += SIN;
    const jd = ms / P.D + 2440587.5, T = (jd - 2451545) / 36525;
    const Mm = (134.963 + 477198.8676 * T) * Math.PI / 180, Ms = (357.529 + 35999.05 * T) * Math.PI / 180;
    idade -= (6.289 * Math.sin(Mm) - 2.1 * Math.sin(Ms)) / 12.19;
    idade = ((idade % SIN) + SIN) % SIN;
    const ilum = (1 - Math.cos(2 * Math.PI * idade / SIN)) / 2;
    let nome;
    if (idade < 1.2 || idade > SIN - 1.2) nome = "Nova";
    else if (idade < 6.4) nome = "Crescente";
    else if (idade < 8.6) nome = "Quarto crescente";
    else if (idade < 13.6) nome = "Crescente gibosa";
    else if (idade < 16.0) nome = "Cheia";
    else if (idade < 21.0) nome = "Minguante gibosa";
    else if (idade < 23.3) nome = "Quarto minguante";
    else nome = "Minguante";
    return { idade, ilum, nome, crescendo: idade < SIN / 2 };
  }

  function luaSVG(m) {
    const r = 44, c = 50, k = Math.cos(2 * Math.PI * m.idade / SIN);
    const rx = Math.abs(k) * r, dir = m.crescendo;
    const s1 = dir ? 1 : 0, s2 = (k > 0) === dir ? 0 : 1;
    const d = `M${c},${c - r} A${r},${r} 0 0 ${s1} ${c},${c + r} A${rx},${r} 0 0 ${s2} ${c},${c - r} Z`;
    return `<circle cx="${c}" cy="${c}" r="${r}" fill="#183b52"/><path d="${d}" fill="#f6e7b8"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#0b2a3d" stroke-width="2"/>`;
  }

  // Nascer e pôr do sol (algoritmo NOAA simplificado).
  function sol(inicio, regiao) {
    const d = P.local(inicio + 12 * P.H, regiao), y = d.getUTCFullYear();
    const base = Date.UTC(y, d.getUTCMonth(), d.getUTCDate());
    const n = Math.floor((base - Date.UTC(y, 0, 0)) / P.D), g = 2 * Math.PI / 365 * (n - 1);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const lat = regiao.lat * Math.PI / 180;
    const ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(lat) * Math.cos(dec)) - Math.tan(lat) * Math.tan(dec)) * 180 / Math.PI;
    const meio = 720 - 4 * regiao.lon - eq;
    return { nascer: base + (meio - 4 * ha) * 60e3, por: base + (meio + 4 * ha) * 60e3 };
  }

  P.Astro = { lua, luaSVG, sol };
})(window.PESCA);
