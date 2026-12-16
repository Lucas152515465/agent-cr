#!/usr/bin/env python3
"""Met à jour data/signaux.json et data/prix.json à partir des CSV de veille.

Usage : python3 scripts/maj_donnees.py /mnt/project-files/veille-motorisation/
Les CSV utilisent « ; » comme séparateur. Un « ; » dans un texte est toléré :
le titre et l'impact sont reconstruits autour de la colonne fiabilité.
"""
import json
import sys
from pathlib import Path

FIAB = {"🟢", "🟡", "🔴"}


def lignes(chemin):
    texte = Path(chemin).read_text(encoding="utf-8").splitlines()
    return [l for l in texte[1:] if l.strip()]


def signaux(chemin):
    out = []
    for l in lignes(chemin):
        c = [x.strip() for x in l.split(";")]
        i = next((k for k in range(4, len(c)) if c[k] in FIAB), None)
        if i is None or len(c) < 8:
            print("ligne ignorée (signaux) :", l[:80], file=sys.stderr)
            continue
        out.append({
            "date": c[0], "categorie": c[1], "acteur": c[2], "pays": c[3],
            "titre": " ; ".join(c[4:i]), "fiabilite": c[i],
            "impact": " ; ".join(c[i + 1:-1]), "url": c[-1],
        })
    return out


def prix(chemin):
    out = []
    for l in lignes(chemin):
        c = [x.strip() for x in l.split(";")]
        if len(c) < 6:
            print("ligne ignorée (prix) :", l[:80], file=sys.stderr)
            continue
        try:
            p = float(c[-2].replace(",", ".").replace(" ", "").replace(" ", ""))
        except ValueError:
            print("prix illisible :", l[:80], file=sys.stderr)
            continue
        out.append({"date": c[0], "produit": " ; ".join(c[1:-4]), "marque": c[-4],
                    "distributeur": c[-3], "prix": p, "url": c[-1]})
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
