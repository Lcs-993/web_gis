"""Gera exemplo.html (autossuficiente) a partir de exemplo.src.html.

Embute tokens.css, components.css, icons.svg e theme.js para a página
abrir direto do disco (file://), sem servidor. Rode após mudar qualquer
um desses arquivos:  python design-system/build_exemplo.py
"""
from pathlib import Path

here = Path(__file__).parent
read = lambda name: (here / name).read_text(encoding="utf-8")

html = read("exemplo.src.html")
html = html.replace("/*@@TOKENS@@*/", read("tokens.css"))
html = html.replace("/*@@COMPONENTS@@*/", read("components.css"))
html = html.replace("<!--@@ICONS@@-->", read("icons.svg"))
# "</script" dentro do JS embutido fecharia o bloco <script> antes da hora.
html = html.replace("/*@@THEMEJS@@*/", read("theme.js").replace("</script", "<\\/script"))
(here / "exemplo.html").write_text(html, encoding="utf-8")
print("exemplo.html gerado")
