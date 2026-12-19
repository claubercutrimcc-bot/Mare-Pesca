"""
Junta o app inteiro (www/) num único arquivo HTML para abrir direto no celular,
sem internet e sem instalar nada (estilos, scripts, regiões e ícone embutidos).

Uso:  python ferramentas/gerar_html_unico.py            → gera mare-pesca.html na raiz do projeto
      python ferramentas/gerar_html_unico.py saida.html
Rode de novo sempre que mudar algo em www/.
"""
import base64, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(RAIZ, "www")
saida = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, "mare-pesca.html")


def ler(rel):
    return open(os.path.join(WWW, rel), encoding="utf-8").read()


html = ler("index.html")

# estilos
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
              lambda m: "<style>\n" + ler(m.group(1)) + "\n</style>", html)

# scripts (protege o fechamento de tag dentro do código)
def script(m):
    codigo = ler(m.group(1)).replace("</script", "<\\/script")
    return f"<script>/* {m.group(1)} */\n{codigo}\n</script>"
html = re.sub(r'<script src="([^"]+)"></script>', script, html)

# ícones embutidos; manifest e service worker não servem para um arquivo solto
svg = base64.b64encode(open(os.path.join(WWW, "icons/icon.svg"), "rb").read()).decode()
png = base64.b64encode(open(os.path.join(WWW, "icons/icon-192.png"), "rb").read()).decode()
html = html.replace('href="icons/icon.svg"', f'href="data:image/svg+xml;base64,{svg}"')
html = html.replace('href="icons/icon-192.png"', f'href="data:image/png;base64,{png}"')
html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)

sobra = re.findall(r'(?:src|href)="(?!data:|https?:|#|mailto:|tel:|geo:)([^"$]+)"', html)
if sobra:
    print("aviso: referências externas que ficaram de fora:", sorted(set(sobra)))

open(saida, "w", encoding="utf-8").write(html)
print(f"gerado {os.path.relpath(saida, RAIZ)} ({os.path.getsize(saida) // 1024} KB)")
