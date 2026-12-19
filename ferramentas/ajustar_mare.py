"""
Gera os campos `tabua` e `harmonico` de uma região a partir de uma tábua de marés.

Entrada: arquivo texto, uma maré por linha, horário LOCAL:
    2026-11-19 01:58 H 5.06
    2026-11-19 08:11 L 1.78
Uso:
    python ajustar_mare.py tabua.txt --fuso -3 > saida.json
Também pode ser importado: `from ajustar_mare import ajustar` (usado por importar_tabua_dhn.py).
Requer: numpy
"""
import sys, json, argparse, datetime as dt
import numpy as np

VEL = {"M2": 28.9841042, "S2": 30.0, "N2": 28.4397295, "K1": 15.0410686,
       "O1": 13.9430356, "M4": 57.9682084, "MS4": 58.9841042}
T0 = dt.datetime(2026, 1, 1, tzinfo=dt.timezone.utc)


def ajustar(eventos, fuso=-3):
    """eventos: lista de (datetime local sem fuso, "H"/"L", altura). Devolve {"tabua", "harmonico"}."""
    tz = dt.timezone(dt.timedelta(hours=fuso))
    eventos = sorted(eventos, key=lambda e: e[0])
    t = np.array([(d.replace(tzinfo=tz) - T0).total_seconds() / 3600 for d, _, _ in eventos])
    h = np.array([float(a) for _, _, a in eventos])

    # curva contínua por interpolação cossenoidal entre preamar/baixa-mar
    tt, hh = [], []
    for i in range(len(t) - 1):
        for f in np.linspace(0, 1, 13)[:-1]:
            tt.append(t[i] + f * (t[i + 1] - t[i])); hh.append(h[i] + (h[i + 1] - h[i]) * (1 - np.cos(np.pi * f)) / 2)
    tt, hh = np.array(tt), np.array(hh)
    A = np.column_stack([np.ones_like(tt)] + [f(np.radians(w) * tt) for w in VEL.values() for f in (np.cos, np.sin)])
    c, *_ = np.linalg.lstsq(A, hh, rcond=None)

    harm = {"T0": "2026-01-01T00:00:00Z", "Z0": round(float(c[0]), 4),
            "c": [[n, w, round(float(c[1 + 2 * i]), 4), round(float(c[2 + 2 * i]), 4)] for i, (n, w) in enumerate(VEL.items())]}
    tabua = ";".join(d.strftime("%y%m%d%H%M") + k + f"{float(a):g}" for d, k, a in eventos)
    return {"tabua": tabua, "harmonico": harm}


def ler_txt(caminho):
    out = []
    for l in open(caminho, encoding="utf-8"):
        p = l.split()
        if len(p) >= 4:
            out.append((dt.datetime.fromisoformat(f"{p[0]} {p[1]}"), p[2], float(p[3])))
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("arquivo"); ap.add_argument("--fuso", type=float, default=-3)
    a = ap.parse_args()
    json.dump(ajustar(ler_txt(a.arquivo), a.fuso), sys.stdout, ensure_ascii=False)
