/* Núcleo: namespace global, registro de regiões e utilidades de data.
 * Sem dependências e sem módulos ES — funciona em navegador, PWA,
 * arquivo aberto direto (file://) e WebView do Android (Capacitor). */
window.PESCA = window.PESCA || {};
(function (P) {
  P.regioes = {};
  P.registrarRegiao = function (r) { P.regioes[r.id] = r; };

  P.H = 3600e3;
  P.D = 86400e3;
  P.MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  P.DIAS = ["dom","seg","ter","qua","qui","sex","sáb"];

  P.pad = n => String(n).padStart(2, "0");
  P.num = (x, d = 1) => x.toFixed(d).replace(".", ",");

  // Hora "local" da região: fuso fixo (Brasil sem horário de verão).
  P.local = (ms, r) => new Date(ms + r.fusoHoras * P.H);
  P.hm = (ms, r) => { const d = P.local(ms, r); return P.pad(d.getUTCHours()) + ":" + P.pad(d.getUTCMinutes()); };
  P.inicioDia = (y, m, d, r) => Date.UTC(y, m - 1, d) - r.fusoHoras * P.H;
  P.hojeISO = r => {
    const d = P.local(Date.now(), r);
    return `${d.getUTCFullYear()}-${P.pad(d.getUTCMonth() + 1)}-${P.pad(d.getUTCDate())}`;
  };
  P.isoDe = (ms, r) => {
    const d = P.local(ms + 12 * P.H, r);
    return `${d.getUTCFullYear()}-${P.pad(d.getUTCMonth() + 1)}-${P.pad(d.getUTCDate())}`;
  };

  // Armazenamento local seguro (pode não existir em alguns contextos).
  P.ler = (k, padrao) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } };
  P.gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
})(window.PESCA);
