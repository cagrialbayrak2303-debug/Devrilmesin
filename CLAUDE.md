# Devrilmesin!: çalışma kuralları

Yanıtlar Türkçe, kısa ve sade olsun.

## Oyunun değişmez istekleri
- Tek parmakla oynanır, herkes birkaç saniyede anlar. Telefonda çalışmalı.
- Asıl duygu: "bir kasa daha alsam mı?" Yük büyüdükçe kazanç da devrilme tehlikesi de artar.
- Bölüm bölüm ilerler; küçük başlar, adım adım güçlenir. Hiçbir tur boşa gitmez.

- Kasalar yolu kapatmaz: kule belli yüksekliği aşmaz, arkasında kalan engel kırmızı ünlemle görünür.
- 12 bölüm, 4 bölge; zorluk azar azar artar. Para yalnız oyunda kazanılır, gerçek para yok. Kayıt anahtarı `devrilmesin1`, eski kayıtlar bozulmamalı.

## Dosyalar
- `js/veri.js` bölümler ve güçlendirmeler; `js/oyun.js` kurallar, kontrol, çizim, ses; `stil.css` ekranlar
- `test/oyun.test.js` bütün bölümleri tarayıcısız oynatıp denetler
- Kurulum ya da derleme adımı yok, düz HTML ve JavaScript.

## Yayın
1. Yeni dalda çalış, bitince `main` dalının son halini al.
2. `node test/oyun.test.js` sorunsuz bitmeli.
3. JavaScript ya da stil değiştiyse `index.html` içindeki `?v=` sayısını ve menüdeki "Sürüm" yazısını birlikte artır. Kullanıcıya linki sonuna `?s=<sürüm>` ekleyerek ver, yoksa telefon eski sayfayı gösterebilir.
4. `main` dalına birleştir. `--force` kullanma; bozulursa `git revert`.
5. Şifre, anahtar, kişisel bilgi koyma. Önbellek işçisi (service worker) ekleme.
