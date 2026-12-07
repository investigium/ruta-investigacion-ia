#!/usr/bin/env python3
"""Mantiene la CSP sin 'unsafe-inline' en scripts: calcula el sha256 de cada <script> en línea
y lo escribe en script-src. Uso: python3 scripts/csp.py (comprueba) · --actualizar (reescribe).
Ejecutar --actualizar después de editar cualquier script en línea."""
import base64, hashlib, re, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
act = "--actualizar" in sys.argv
mal = []
for f in sorted(R.glob("*.html")):
    t = f.read_text(encoding="utf-8")
    m = re.search(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")', t)
    if not m: continue
    cuerpos = re.findall(r'<script(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>(.*?)</script>', t, re.S)
    hashes = ["'sha256-%s'" % base64.b64encode(hashlib.sha256(c.encode("utf-8")).digest()).decode() for c in cuerpos if c.strip()]
    partes = [p.strip() for p in m.group(2).split(";") if p.strip()]
    nuevas = []
    for p in partes:
        if p.startswith("script-src"):
            fuentes = [x for x in p.split()[1:] if x != "'unsafe-inline'" and not x.startswith("'sha256-")]
            p = " ".join(["script-src"] + fuentes + hashes)
        nuevas.append(p)
    for d in ("object-src 'none'", "base-uri 'self'", "form-action 'self'"):
        if not any(x.startswith(d.split()[0]) for x in nuevas): nuevas.append(d)
    csp = "; ".join(nuevas)
    if csp != m.group(2):
        if act: f.write_text(t[:m.start(2)] + csp + t[m.end(2):], encoding="utf-8"); print(f"Actualizada: {f.name} ({len(hashes)} scripts)")
        else: mal.append(f"CSP desactualizada en {f.name}: ejecuta python3 scripts/csp.py --actualizar")
print("\n".join(mal) or ("OK" if not act else "Listo"))
sys.exit(1 if mal else 0)
