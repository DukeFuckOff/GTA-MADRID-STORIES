#!/usr/bin/env python3
"""Genera GTA-Madrid-Stories.html (un solo archivo) a partir de index.html, css/ y js/."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + (root / 'css/style.css').read_text(encoding='utf-8') + '\n</style>')
html = html.replace('<script src="lib/three.min.js"></script>', '<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>')
def inline(m):
    p = m.group(1)
    return '<script>\n// ===== ' + p + ' =====\n' + (root / p).read_text(encoding='utf-8') + '\n</script>'
html = re.sub(r'<script src="(js/[^"]+)"></script>', inline, html)
(root / 'GTA-Madrid-Stories.html').write_text(html, encoding='utf-8')
print('ok', len(html))
