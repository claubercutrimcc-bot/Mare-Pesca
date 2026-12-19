"""
Importa a tábua anual da Marinha (DHN/CHM) de um porto e atualiza a região no app.

Passo a passo (uma vez por ano, quando a Marinha publicar a tábua do ano seguinte):
  1. Baixe o PDF do porto no site do Centro de Hidrografia da Marinha:
       https://www.marinha.mil.br/chm  →  Tábuas de Maré  →  ano  →  estado  →  porto
     (o script não baixa sozinho: o site da Marinha bloqueia downloads automáticos)
  2. Rode, para cada região:
       python ferramentas/importar_tabua_dhn.py --regiao recife ~/Downloads/recife-2027.pdf
  3. Confira o resumo impresso, aumente a VERSAO em www/sw.js e gere o app.

Também aceita .txt com uma maré por linha ("2027-01-01 03:31 2.25", H/L opcional).

Opções:
  --listar          mostra regiões e a estação da Marinha indicada para cada uma
  --simular         só confere a leitura, sem gravar nada
  --substituir      descarta a tábua atual em vez de juntar com a nova
  --desde AAAA-MM-DD  descarta marés anteriores a esta data (padrão: 30 dias atrás)

Requer: numpy e pdfplumber (pip install numpy pdfplumber)
"""
import argparse, datetime as dt, json, os, re, subprocess, sys
from collections import Counter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI)
from ajustar_mare import ajustar  # noqa: E402

# Região do app → estação da Marinha e onde a tábua fica guardada.
# "manual": a tábua fica direto no arquivo da região; "gerada": em ferramentas/mares/<arquivo>.json
PORTOS = {
    "sao-luis":             {"estacao": "São Luís (MA)",                   "tipo": "manual", "arquivo": "sao-luis"},
    "fortaleza":            {"estacao": "Porto de Mucuripe - Fortaleza (CE)", "tipo": "gerada", "arquivo": "fortaleza"},
    "recife":               {"estacao": "Porto do Recife (PE)",            "tipo": "gerada", "arquivo": "recife"},
    "canavieiras":          {"estacao": "Porto de Ilhéus - Malhado (BA)",  "tipo": "gerada", "arquivo": "canavieiras",
                             "nota": "Canavieiras não tem estação própria; Ilhéus é a mais próxima (~100 km). Horários podem variar alguns minutos."},
    "bertioga":             {"estacao": "Porto de Santos (SP)",            "tipo": "gerada", "arquivo": "bertioga",
                             "nota": "Bertioga não tem estação própria; Santos é a mais próxima."},
    "angra-dos-reis":       {"estacao": "Porto de Angra dos Reis (RJ)",    "tipo": "gerada", "arquivo": "angra"},
    "sao-francisco-do-sul": {"estacao": "Porto de São Francisco do Sul (SC)", "tipo": "gerada", "arquivo": "sfs"},
    "florianopolis":        {"estacao": "Porto de Florianópolis (SC)",     "tipo": "gerada", "arquivo": "florianopolis"},
}
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
         "agosto", "setembro", "outubro", "novembro", "dezembro"]
RE_HORA, RE_ALT, RE_DIA = re.compile(r"^\d{4}$"), re.compile(r"^-?\d{1,2}\.\d{1,2}$"), re.compile(r"^\d{2}$")


def sem_acento(s):
    return s.lower().replace("ç", "c")


# ---------- leitura do PDF da Marinha ----------
def ler_pdf(caminho, ano=None):
    """Lê o PDF da DHN: cada página tem 4 meses lado a lado; cada mês tem duas colunas de dias
    (01–16 e 17–31); abaixo de cada dia vêm até 4 marés no formato "HHMM altura"."""
    try:
        import pdfplumber
    except ImportError:
        raise SystemExit("Falta o pdfplumber. Instale com:  pip install pdfplumber numpy")
    eventos, avisos = [], []
    with pdfplumber.open(caminho) as pdf:
        for np_, pag in enumerate(pdf.pages, 1):
            texto = pag.extract_text() or ""
            if ano is None:
                m = re.search(r"-\s*((?:19|20)\d{2})\b", texto)
                if m: ano = int(m.group(1))
            ws = pag.extract_words(keep_blank_chars=False, use_text_flow=False)
            meses = sorted([w for w in ws if sem_acento(w["text"]) in [sem_acento(x) for x in MESES]], key=lambda w: w["x0"])
            if not meses:
                continue
            nums_mes = [[sem_acento(x) for x in MESES].index(sem_acento(w["text"])) + 1 for w in meses]
            topo_meses = max(w["bottom"] for w in meses)

            # pares "HHMM altura" na mesma linha
            usados, pares = set(), []
            ordem = sorted(range(len(ws)), key=lambda i: (round(ws[i]["top"]), ws[i]["x0"]))
            for a, b in zip(ordem, ordem[1:]):
                wa, wb = ws[a], ws[b]
                if (RE_HORA.match(wa["text"]) and RE_ALT.match(wb["text"]) and abs(wa["top"] - wb["top"]) < 3
                        and 0 <= wb["x0"] - wa["x1"] < 40 and wa["top"] > topo_meses
                        and int(wa["text"][:2]) < 24 and int(wa["text"][2:]) < 60):
                    pares.append((wa, float(wb["text"]))); usados.update((a, b))
            # números de dia (01–31) abaixo dos nomes dos meses
            dias = [ws[i] for i in range(len(ws)) if i not in usados and RE_DIA.match(ws[i]["text"])
                    and 1 <= int(ws[i]["text"]) <= 31 and ws[i]["top"] > topo_meses]
            if not pares or not dias:
                continue
            # agrupa os números de dia em colunas pela posição x
            xs = sorted(set(round(d["x0"]) for d in dias))
            colunas = []
            for x in xs:
                if colunas and x - colunas[-1][-1] < 15: colunas[-1].append(x)
                else: colunas.append([x])
            col_x = [min(c) for c in colunas]
            por_mes = len(col_x) // len(meses) if len(col_x) % len(meses) == 0 else None
            if not por_mes:
                avisos.append(f"página {np_}: {len(col_x)} colunas de dias para {len(meses)} meses — layout inesperado")
                continue

            def coluna(x):
                i = max([k for k, cx in enumerate(col_x) if cx <= x + 3], default=None)
                return i

            for w, alt in pares:
                c = coluna(w["x0"])
                if c is None: continue
                candidatos = [d for d in dias if coluna(d["x0"]) == c and d["top"] <= w["top"] + 2]
                if not candidatos: continue
                dia = int(max(candidatos, key=lambda d: d["top"])["text"])
                mes = nums_mes[c // por_mes]
                try:
                    data = dt.datetime(ano, mes, dia, int(w["text"][:2]), int(w["text"][2:]))
                except (ValueError, TypeError):
                    avisos.append(f"página {np_}: data inválida {dia}/{mes} {w['text']}"); continue
                eventos.append((data, None, alt))
    if ano is None:
        raise SystemExit("Não achei o ano no PDF. Informe com --ano 2027.")
    return sorted(set(eventos), key=lambda e: e[0]), avisos


def ler_txt(caminho):
    out = []
    for l in open(caminho, encoding="utf-8"):
        p = l.replace(",", ".").split()
        if len(p) < 3 or not re.match(r"\d{4}-\d{2}-\d{2}", p[0]): continue
        tipo = p[2].upper() if p[2].upper() in ("H", "L") else None
        alt = float(p[3] if tipo else p[2])
        out.append((dt.datetime.fromisoformat(f"{p[0]} {p[1]}"), tipo, alt))
    return sorted(out, key=lambda e: e[0]), []


# ---------- conferência ----------
def classificar(ev):
    """Marca preamar (H) e baixa-mar (L) comparando cada maré com as vizinhas."""
    out = []
    for i, (d, t, a) in enumerate(ev):
        if t is None:
            viz = [ev[j][2] for j in (i - 1, i + 1) if 0 <= j < len(ev)]
            t = "H" if a > sum(viz) / len(viz) else "L"
        out.append((d, t, a))
    return out


def conferir(ev):
    prob = []
    for (d0, t0, _), (d1, t1, _) in zip(ev, ev[1:]):
        horas = (d1 - d0).total_seconds() / 3600
        if t0 == t1: prob.append(f"{d0:%d/%m %H:%M} e {d1:%d/%m %H:%M}: duas {('preamares' if t0 == 'H' else 'baixa-mares')} seguidas")
        if horas > 9: prob.append(f"{d0:%d/%m %H:%M} → {d1:%d/%m %H:%M}: intervalo de {horas:.1f} h (falta maré?)")
        if horas < 1.5: prob.append(f"{d0:%d/%m %H:%M} → {d1:%d/%m %H:%M}: intervalo de só {horas:.1f} h")
    por_dia = Counter(d.date() for d, _, _ in ev)
    prob += [f"{dia:%d/%m}: {n} marés no dia" for dia, n in por_dia.items() if n > 4]
    return prob


def altura_modelo(harm, quando, fuso):
    import math
    t = (quando.replace(tzinfo=dt.timezone(dt.timedelta(hours=fuso))) - dt.datetime(2026, 1, 1, tzinfo=dt.timezone.utc)).total_seconds() / 3600
    return harm["Z0"] + sum(a * math.cos(math.radians(w) * t) + b * math.sin(math.radians(w) * t) for _, w, a, b in harm["c"])


def diferenca_referencia(antigos, novos, fuso):
    """Diferença média de nível (m) entre a tábua atual e a nova. Usa as marés do período em comum;
    sem período em comum, compara a tábua atual com o modelo ajustado à nova."""
    pares = []
    for d, t, a in antigos:
        perto = [n for n in novos if n[1] == t and abs((n[0] - d).total_seconds()) < 3600]
        if perto: pares.append(a - perto[0][2])
    if len(pares) >= 6:
        return sum(pares) / len(pares), f"{len(pares)} marés em comum"
    harm = ajustar(novos, fuso)["harmonico"]
    ult = antigos[-12:]
    difs = [a - altura_modelo(harm, d, fuso) for d, _, a in ult]
    return sum(difs) / len(difs), "comparação com o modelo da tábua nova"


def juntar(antigos, novos, substituir, desde, fuso):
    if substituir or not antigos:
        tudo = novos
    else:
        ini = novos[0][0]
        anteriores = [e for e in antigos if e[0] < ini - dt.timedelta(hours=2)]
        if anteriores and (ini - anteriores[-1][0]).total_seconds() / 3600 > 13:
            print(f"  aviso: buraco entre a tábua atual ({anteriores[-1][0]:%d/%m/%Y}) e a nova ({ini:%d/%m/%Y}); a atual foi descartada.")
            anteriores = []
        if anteriores:
            dif, como = diferenca_referencia(antigos, novos, fuso)
            print(f"  nível da tábua atual vs nova: {dif:+.2f} m ({como})")
            if abs(dif) > 0.15:
                print("  aviso: as tábuas usam níveis de referência diferentes; para a curva não ter degrau,"
                      " a tábua atual foi descartada (antes da nova, o app usa o modelo ajustado à Marinha).")
                anteriores = []
        tudo = anteriores + novos
    return [e for e in tudo if e[0] >= desde]


# ---------- leitura e gravação da região ----------
def tabua_para_eventos(tabua):
    out = []
    for item in filter(None, tabua.split(";")):
        m = re.match(r"(\d{10})([HL])(-?[\d.]+)", item)
        out.append((dt.datetime.strptime(m.group(1), "%y%m%d%H%M"), m.group(2), float(m.group(3))))
    return out


def arquivo_regiao(rid):
    return os.path.join(RAIZ, "www", "data", "regioes", rid + ".js")


def ler_atual(rid, cfg):
    if cfg["tipo"] == "gerada":
        p = os.path.join(AQUI, "mares", cfg["arquivo"] + ".json")
        if not os.path.exists(p): return [], ""
        d = json.load(open(p, encoding="utf-8"))
        return tabua_para_eventos(d["tabua"]), d.get("fonte", "")
    js = open(arquivo_regiao(rid), encoding="utf-8").read()
    tab = re.search(r'\btabua:\s*"([^"]*)"', js).group(1)
    fonte = re.search(r'\bfonte:\s*"([^"]*)"', js)
    return tabua_para_eventos(tab), fonte.group(1) if fonte else ""


def descrever_fonte(eventos, fonte_nova, fonte_antiga, ini_nova):
    antigos = [e for e in eventos if e[0] < ini_nova]
    if antigos and fonte_antiga and fonte_antiga != fonte_nova:
        return f"{fonte_antiga} até {antigos[-1][0]:%d/%m/%Y}; {fonte_nova}"
    return fonte_nova


def gravar(rid, cfg, eventos, fonte, fuso):
    res = ajustar(eventos, fuso)
    res["fonte"] = fonte
    if cfg["tipo"] == "gerada":
        base = os.path.join(AQUI, "mares", cfg["arquivo"])
        with open(base + ".txt", "w", encoding="utf-8") as f:
            f.writelines(f"{d:%Y-%m-%d %H:%M} {t} {a:g}\n" for d, t, a in eventos)
        json.dump(res, open(base + ".json", "w", encoding="utf-8"), ensure_ascii=False)
        subprocess.run([sys.executable, os.path.join(AQUI, "regioes_novas.py")], check=True, cwd=AQUI, stdout=subprocess.DEVNULL)
    else:
        p = arquivo_regiao(rid)
        js = open(p, encoding="utf-8").read()
        js = re.sub(r'(\btabua:\s*)"[^"]*"', lambda m: m.group(1) + json.dumps(res["tabua"]), js, count=1)
        js = re.sub(r'(\bharmonico:\s*)\{.*?\]\]\}', lambda m: m.group(1) + json.dumps(res["harmonico"], ensure_ascii=False), js, count=1, flags=re.S)
        js = re.sub(r'(\bfonte:\s*)"[^"]*"', lambda m: m.group(1) + json.dumps(fonte, ensure_ascii=False), js, count=1)
        open(p, "w", encoding="utf-8").write(js)
        with open(os.path.join(AQUI, f"tabua-{rid}.txt"), "w", encoding="utf-8") as f:
            f.writelines(f"{d:%Y-%m-%d %H:%M} {t} {a:g}\n" for d, t, a in eventos)
    return res


def limites_sugeridos(ev):
    """Amplitude diária: maré grande ≈ 75% mais altas, maré pequena ≈ 25% mais baixas."""
    por_dia = {}
    for d, _, a in ev: por_dia.setdefault(d.date(), []).append(a)
    amps = sorted(max(v) - min(v) for v in por_dia.values() if len(v) >= 3)
    if len(amps) < 20: return None
    return round(amps[int(len(amps) * .75)], 2), round(amps[int(len(amps) * .25)], 2)


def main():
    ap = argparse.ArgumentParser(description="Importa a tábua anual da Marinha (DHN) para uma região do app.")
    ap.add_argument("arquivo", nargs="?", help="PDF da Marinha ou .txt")
    ap.add_argument("--regiao", choices=sorted(PORTOS))
    ap.add_argument("--ano", type=int)
    ap.add_argument("--fuso", type=float, default=-3)
    ap.add_argument("--simular", action="store_true")
    ap.add_argument("--substituir", action="store_true")
    ap.add_argument("--desde", help="AAAA-MM-DD")
    ap.add_argument("--listar", action="store_true")
    a = ap.parse_args()

    if a.listar or not a.arquivo or not a.regiao:
        print("Região               → estação da Marinha (baixe este PDF)")
        for rid, c in PORTOS.items():
            print(f"  {rid:22s} {c['estacao']}" + (f"\n  {'':22s} obs.: {c['nota']}" if c.get("nota") else ""))
        print("\nManaus e Barcelos são de rio: não usam tábua de maré.")
        if not a.listar: print("\nUso: python ferramentas/importar_tabua_dhn.py --regiao recife tabua.pdf")
        return

    cfg = PORTOS[a.regiao]
    novos, avisos = (ler_pdf(a.arquivo, a.ano) if a.arquivo.lower().endswith(".pdf") else ler_txt(a.arquivo))
    if not novos: raise SystemExit("Nenhuma maré encontrada no arquivo.")
    novos = classificar(novos)
    ano_lido = Counter(d.year for d, _, _ in novos).most_common(1)[0][0]
    print(f"{cfg['estacao']}: {len(novos)} marés lidas, de {novos[0][0]:%d/%m/%Y} a {novos[-1][0]:%d/%m/%Y}")
    dias = len({d.date() for d, _, _ in novos})
    if dias < 330: print(f"  aviso: só {dias} dias com maré (o esperado para um ano é ~365).")
    for x in avisos + conferir(novos)[:15]: print("  aviso:", x)

    antigos, fonte_antiga = ler_atual(a.regiao, cfg)
    desde = dt.datetime.fromisoformat(a.desde) if a.desde else dt.datetime.now() - dt.timedelta(days=30)
    eventos = juntar(antigos, novos, a.substituir, desde, a.fuso)
    fonte = descrever_fonte(eventos, f"Marinha do Brasil (DHN/CHM) — Tábua {ano_lido}, {cfg['estacao']}", fonte_antiga, novos[0][0])
    print(f"  tábua final: {len(eventos)} marés, de {eventos[0][0]:%d/%m/%Y} a {eventos[-1][0]:%d/%m/%Y} (~{len(eventos) * 16 // 1024} KB)")
    lim = limites_sugeridos(eventos)
    if lim: print(f"  limites sugeridos: maré grande ≥ {lim[0]} m, maré pequena ≤ {lim[1]} m (amplitude do dia)")
    if cfg.get("nota"): print("  obs.:", cfg["nota"])
    if a.simular:
        print("  (simulação: nada foi gravado)"); return
    gravar(a.regiao, cfg, eventos, fonte, a.fuso)
    print(f"  gravado em {os.path.relpath(arquivo_regiao(a.regiao), RAIZ)}. Lembre de aumentar a VERSAO em www/sw.js.")


if __name__ == "__main__":
    main()
