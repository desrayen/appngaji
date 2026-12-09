#!/usr/bin/env python3
"""Susun data situs dari dua sumber terbuka (keduanya berlisensi MIT):

- rioastamal/quran-json  : teks Arab (Kemenag), terjemahan, tafsir Kemenag
- gadingnst/quran-api    : bacaan latin, nama/arti/deskripsi surat, pembagian juz

Pemakaian:
  python3 scripts/build_data.py /path/quran-json /path/quran-api
"""
import json, re, sys, os

rio_dir, gad_dir = sys.argv[1], sys.argv[2]
gad = json.load(open(os.path.join(gad_dir, "data", "quran.json"), encoding="utf-8"))["data"]
out = os.path.join(os.path.dirname(__file__), "..", "data")

def slugify(name):
    return re.sub(r"[^a-z0-9-]", "", name.lower().replace(" ", "-"))

def clean(s):
    return re.sub(r"\s+", " ", s).strip()

surat_index, juz = [], {}
for s in gad:
    no = s["number"]
    rio = json.load(open(os.path.join(rio_dir, "surah", f"{no}.json"), encoding="utf-8"))[str(no)]
    assert int(rio["number_of_ayah"]) == s["numberOfVerses"] == len(s["verses"])
    verses, tafsir = [], []
    for v in s["verses"]:
        n = v["number"]["inSurah"]
        j = v["meta"]["juz"]
        verses.append([
            clean(rio["text"][str(n)]),
            clean(v["text"]["transliteration"]["en"]),
            clean(rio["translations"]["id"]["text"][str(n)]),
            j,
        ])
        tafsir.append(clean(rio["tafsir"]["id"]["kemenag"]["text"][str(n)]))
        g = juz.setdefault(j, [])
        if g and g[-1][0] == no:
            g[-1][2] = n
        else:
            g.append([no, n, n])
    surat_index.append({
        "no": no,
        "slug": slugify(s["name"]["transliteration"]["id"]),
        "nama": s["name"]["transliteration"]["id"],
        "arti": s["name"]["translation"]["id"],
        "arab": s["name"]["long"],
        "jenis": s["revelation"]["id"],
        "ayat": s["numberOfVerses"],
        "bismillah": s["preBismillah"] is not None,
        "deskripsi": clean(s["tafsir"]["id"]),
    })
    json.dump(verses, open(os.path.join(out, "surat", f"{no}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump(tafsir, open(os.path.join(out, "tafsir", f"{no}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

json.dump(surat_index, open(os.path.join(out, "surat.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump([[x["slug"], x["nama"], x["arti"], x["ayat"]] for x in surat_index], open(os.path.join(out, "surat-ringkas.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump([juz[k] for k in sorted(juz)], open(os.path.join(out, "juz.json"), "w", encoding="utf-8"), separators=(",", ":"))
bism = clean(json.load(open(os.path.join(rio_dir, "surah", "1.json"), encoding="utf-8"))["1"]["text"]["1"])
json.dump({"bismillah": bism}, open(os.path.join(out, "teks.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("surat", len(surat_index), "ayat", sum(x["ayat"] for x in surat_index), "juz", len(juz))
