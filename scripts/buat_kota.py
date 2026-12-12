import json, re, sys, collections
r = json.load(open('/tmp/work/wil.json'))
prov_nama = {"Daerah Khusus Ibukota Jakarta": "DKI Jakarta", "Daerah Istimewa Yogyakarta": "DI Yogyakarta"}
def slug(s):
    s = s.lower().replace("'", "")
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
prov = []
for x in r:
    if len(x[0]) == 2:
        n = prov_nama.get(x[1].strip(), x[1].strip())
        prov.append({"kode": x[0], "nama": n, "slug": slug(n), "ibukota": x[2].strip()})
kota = []
for x in r:
    if len(x[0]) != 5: continue
    nama = re.sub(r'\s+', ' ', x[1].strip()).replace(' Administrasi ', ' ')
    jenis, sisa = nama.split(' ', 1)
    assert jenis in ('Kabupaten', 'Kota'), nama
    ibu = x[2].strip() or {'Kepulauan Tanimbar': 'Saumlaki'}[sisa]
    kota.append([slug(nama), jenis, sisa, ibu, x[0][:2], round(float(x[3]), 4), round(float(x[4]), 4), round(float(x[5])), int(x[6]), (None if x[7] == "NULL" else round(float(x[7]), 1)), (None if x[8] == "NULL" else int(float(x[8])))])
for k in kota:
    if k[0] == 'kabupaten-wakatobi':
        # Bujur di sumber kehilangan angka ratusan (23,5389); Wangi-Wangi ada di 123,5389 BT, di tepi pantai.
        assert k[6] == 23.5389
        k[6] = 123.5389
        k[7] = 10
slugs = collections.Counter(k[0] for k in kota)
assert all(v == 1 for v in slugs.values()), [s for s, v in slugs.items() if v > 1]
# urut: provinsi menurut kode, kota menurut nama
kota.sort(key=lambda k: (k[4], k[1] == 'Kota', k[2]))
out = {"sumber": "Kode dan data wilayah: Kepmendagri No 300.2.2-2138 Tahun 2025 (dihimpun cahyadsn/wilayah, lisensi MIT). Koordinat dan ketinggian adalah titik ibu kota kabupaten/kota.",
       "kolom": ["slug", "jenis", "nama", "ibukota", "kodeProvinsi", "lintang", "bujur", "ketinggianMeter", "zonaWaktuUTC", "luasKm2", "penduduk"],
       "provinsi": prov, "kota": kota}
s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
s = s.replace('],[', '],\n[').replace('"provinsi":[', '"provinsi":[\n').replace('"kota":[', '"kota":[\n').replace('},{', '},\n{')
open(sys.argv[1], 'w').write(s + '\n')
ring = [[k[0], k[1] + ' ' + k[2], k[4], k[5], k[6]] for k in kota]
open(sys.argv[2], 'w').write(json.dumps(ring, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(prov), len(kota))
for k in kota:
    if not (-11.5 < k[5] < 6.5 and 94.5 < k[6] < 141.5): print('KOORD?', k)
    if k[7] > 2500 or k[7] < 0: print('ELV?', k)
import collections
print(collections.Counter((k[4], k[8]) for k in kota if k[8] != {'1':7,'2':7,'3':7,'5':8,'6':0,'7':8,'8':9,'9':9}[k[4][0]]))
print([k for k in kota if k[0] in ('kota-bogor','kabupaten-bogor','kota-jakarta-pusat','kabupaten-kepulauan-seribu','kabupaten-kepulauan-tanimbar','kota-baubau','kabupaten-tolitoli','kabupaten-tojo-una-una','kabupaten-pangkajene-dan-kepulauan')])
print(sorted(k[7] for k in kota)[-12:])
