#!/usr/bin/env python3
"""Met à jour data/signaux.json et data/prix.json à partir des CSV de veille.

Usage : python3 scripts/maj_donnees.py /mnt/project-files/veille-motorisation/
Les CSV utilisent « ; » comme séparateur. Un « ; » dans un texte est toléré :
le titre et l'impact sont reconstruits autour de la colonne fiabilité.

Colonne facultative en dernière position : « sections », liste d'id séparés par des
virgules parmi etude-marketing, veille-concurrentielle, paid-media,
marketing-automation, tracking, seo-geo. Vide = veille-concurrentielle.
"""
import json
import sys
from pathlib import Path

FIAB = {"🟢", "🟡", "🔴"}
SECTIONS = {"etude-marketing", "veille-concurrentielle", "paid-media",
            "marketing-automation", "tracking", "seo-geo"}
DEFAUT = "veille-concurrentielle"


def lignes(chemin):
    """Renvoie (champs, sections) pour chaque ligne ; sections lue si l'en-tête finit par « sections »."""
    texte = Path(chemin).read_text(encoding="utf-8").splitlines()
    avec = texte[0].strip().split(";")[-1].strip().lower() == "sections"
    out = []
    for l in texte[1:]:
        if not l.strip():
            continue
        c = [x.strip() for x in l.split(";")]
        secs = []
        if avec:
            brut = c.pop()
            secs = [s.strip() for s in brut.split(",") if s.strip()]
            for s in secs:
                if s not in SECTIONS:
                    print("section inconnue :", s, file=sys.stderr)
            secs = [s for s in secs if s in SECTIONS]
        out.append((c, secs or [DEFAUT]))
    return out


def signaux(chemin):
    out = []
    for c, secs in lignes(chemin):
        l = ";".join(c)
        i = next((k for k in range(4, len(c)) if c[k] in FIAB), None)
        if i is None or len(c) < 8:
            print("ligne ignorée (signaux) :", l[:80], file=sys.stderr)
            continue
        out.append({
            "date": c[0], "categorie": c[1], "acteur": c[2], "pays": c[3],
            "titre": " ; ".join(c[4:i]), "fiabilite": c[i],
            "impact": " ; ".join(c[i + 1:-1]), "url": c[-1], "sections": secs,
        })
    return out


def prix(chemin):
    out = []
    for c, secs in lignes(chemin):
        l = ";".join(c)
        if len(c) < 6:
            print("ligne ignorée (prix) :", l[:80], file=sys.stderr)
            continue
        try:
            p = float(c[-2].replace(",", ".").replace(" ", "").replace(" ", ""))
        except ValueError:
            print("prix illisible :", l[:80], file=sys.stderr)
            continue
        out.append({"date": c[0], "produit": " ; ".join(c[1:-4]), "marque": c[-4],
                    "distributeur": c[-3], "prix": p, "url": c[-1], "sections": secs})
    return out


def main():
    src = Path(sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/veille-motorisation/")
    racine = Path(__file__).resolve().parent.parent / "data"
    racine.mkdir(exist_ok=True)
    s = signaux(src / "historique-signaux.csv")
    p = prix(src / "prix-moteurs.csv")
    (racine / "signaux.json").write_text(json.dumps(s, ensure_ascii=False, indent=1), encoding="utf-8")
    (racine / "prix.json").write_text(json.dumps(p, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(s)} signaux, {len(p)} prix")


if __name__ == "__main__":
    main()
