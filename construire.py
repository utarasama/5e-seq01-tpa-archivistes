"""Assemble sources/ en un seul fichier HTML qui marche sans Internet.

Usage : python3 construire.py
"""
import base64
import json
import re
from pathlib import Path

RACINE = Path(__file__).resolve().parent
SOURCES = RACINE / "sources"
SORTIE = RACINE / "5e-seq01-tpa-archivistes.html"


def en_base64(chemin, type_mime):
    return f"data:{type_mime};base64," + base64.b64encode(chemin.read_bytes()).decode()


def lire(nom):
    return (SOURCES / nom).read_text(encoding="utf-8")


style = re.sub(r"url\((polices/[^)]+)\)", lambda m: f"url({en_base64(SOURCES / m[1], 'font/woff2')})", lire("style.css"))
images = {f.stem: en_base64(f, "image/webp") for f in sorted((SOURCES / "images").glob("*.webp"))}
attendues = set(re.findall(r'id: "(\w+)", nom:', lire("consoles.js")))
if attendues != set(images):
    raise SystemExit(f"Photos et consoles ne correspondent pas : {attendues ^ set(images)}")
donnees = f"const IMAGES = {json.dumps(images, indent=0)};\n" + lire("consoles.js")

page = lire("page.html")
for repere, contenu in (("/*STYLE*/", style), ("/*DONNEES*/", donnees), ("/*DESSINS*/", lire("dessins.js")), ("/*SCRIPT*/", lire("script.js"))):
    page = page.replace(repere, contenu)
SORTIE.write_text(page, encoding="utf-8")
print(f"{SORTIE.name} : {SORTIE.stat().st_size // 1024} Ko, {len(images)} photos")
