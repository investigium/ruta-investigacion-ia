#!/usr/bin/env python3
"""Validación antes de publicar: archivos locales enlazados existen, JSON válidos,
sin claves expuestas y sin comillas angulares. Uso: python3 scripts/validar.py"""
import json, re, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
err = []
for f in R.rglob("*.json"):
    if any(p in f.parts for p in ("node_modules", ".git")): continue
    try: json.loads(f.read_text(encoding="utf-8"))
    except Exception as e: err.append(f"JSON inválido {f.relative_to(R)}: {e}")
SECRETO = re.compile(r"(sk-[A-Za-z0-9_-]{20,}|hf_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36})")
for f in R.rglob("*"):
    if f.suffix not in (".html", ".js", ".css", ".md", ".json") or any(p in f.parts for p in ("node_modules", ".git")): continue
    t = f.read_text(encoding="utf-8", errors="ignore")
    if SECRETO.search(t): err.append(f"Posible clave expuesta en {f.relative_to(R)}")
    if f.suffix == ".html":
        if "«" in t: err.append(f"Comillas angulares «» en {f.relative_to(R)}; usar “ ”")
        for ref in re.findall(r'(?:src|href)="([^"#?:]+\.(?:html|js|css|jpe?g|png|webp|svg|docx|json|ico))"', t):
            if not ref.startswith("/") and not (f.parent / ref).exists():
                err.append(f"Enlace roto en {f.name}: {ref}")
import subprocess
if (R/"scripts/csp.py").exists():
    r=subprocess.run([sys.executable,str(R/"scripts/csp.py")],capture_output=True,text=True)
    if r.returncode: err.append(r.stdout.strip())
print("\n".join(err) or "OK")
sys.exit(1 if err else 0)
