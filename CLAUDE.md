# Dengo: çalışma kuralları

Yanıtlar Türkçe, kısa ve sade olsun.

## Oyunun değişmez istekleri
- Oyunun ve kahramanın adı Dengo (dengeden). Dört dünyada aynı kahraman: kasket, turkuaz yelek, mavi pantolon. Şimdilik yalnız Türkçe. Depo adı ve yayın adresi eski adla kalır.
- Tek parmakla oynanır, herkes birkaç saniyede anlar. Telefonda çalışmalı.
- Asıl duygu: "bir kasa daha alsam mı?" Yük büyüdükçe kazanç da devrilme tehlikesi de artar.
- Bölüm bölüm ilerler; küçük başlar, adım adım güçlenir. Hiçbir tur boşa gitmez.

- Kasalar yolu kapatmaz: kule belli yüksekliği aşmaz, arkasında kalan engel kırmızı ünlemle görünür.
- Dört dünya, yirmişer bölüm: Köy yolu (kasa), Çarşı (çay tepsisi), Trafik (motorla paket), Düğün (pasta, altın toplanır). Tek parmak ve denge kuralı hiç değişmez; yük ve yer değişir. Zorluk azar azar artar.
- `DENEME` açıkken her dünyanın ilk bölümü açıktır; yayılırken kapat.
- Para yalnız oyunda kazanılır, gerçek para yok. Kayıt anahtarı `devrilmesin1`, eski kayıtlar bozulmamalı.

- Uçan halı: tuşla kısa süre uçulur, engele takılmaz. Yolda ara sıra çıkar, Atölye'de oyun parasıyla alınır (`HALI`, `js/veri.js`).

## Dosyalar
- `js/veri.js` dünyalar, bölümler ve güçlendirmeler; `js/oyun.js` kurallar, kontrol, çizim, ses; `stil.css` ekranlar
- `js/uc.js` dört dünyanın 3D sahnesi (three.js, `lib/`), `js/modeller.js` 3D modeller; yalnız çizer, kural içermez. `js/cevre.js` yol kenarları ve zeminler. Ölçü Çarşı'dır: dolu ama düzenli kenar, dokulu zemin, iki yandan çerçevelenen yol; küçük dağınık süs ve çiçek konmaz. 3D açılamazsa oyun 2D çizime döner. Hareketli nesne sayısı az tutulur, dükkânlar tek geometride birleşir
- `js/ses.js` müzik ve efekt çalar; `ses/` dosyalarını `araclar/muzik.py` üretir (özgün beste, hazır kayıt yok). Ses değişince `ses.js` içindeki `?v=` de artar
- `test/oyun.test.js` bütün bölümleri tarayıcısız oynatıp denetler
- Kurulum ya da derleme adımı yok, düz HTML ve JavaScript.

## Yayın
1. Yeni dalda çalış, bitince `main` dalının son halini al.
2. `node test/oyun.test.js` sorunsuz bitmeli.
3. JavaScript ya da stil değiştiyse `index.html` içindeki `?v=` sayısını ve menüdeki "Sürüm" yazısını birlikte artır. Kullanıcıya linki sonuna `?s=<sürüm>` ekleyerek ver, yoksa telefon eski sayfayı gösterebilir.
4. `main` dalına birleştir. `--force` kullanma; bozulursa `git revert`.
5. Şifre, anahtar, kişisel bilgi koyma. Önbellek işçisi (service worker) ekleme.
