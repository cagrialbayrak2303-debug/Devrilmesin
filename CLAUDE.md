# Dengo: çalışma kuralları

Yanıtlar Türkçe, kısa ve sade olsun.

## Oyunun değişmez istekleri
- Oyunun ve kahramanın adı Dengo (dengeden). Dört dünyada aynı kahraman: kasket, turkuaz yelek, mavi pantolon. Şimdilik yalnız Türkçe. Depo adı ve yayın adresi eski adla kalır.
- Tek parmakla oynanır, herkes birkaç saniyede anlar. Telefonda çalışmalı.
- Asıl duygu: "bir kasa daha alsam mı?" Yük büyüdükçe kazanç da devrilme tehlikesi de artar.
- Dört oyunun her birinde 50 bölüm vardır (`bolum`, `js/veri.js`): istenen yükle varışa ulaş, fazla yük fazla yıldız. Bölümler gittikçe zorlaşır, en çok da denge hassaslaşır (`has`); her 5. bölüm dolu yük, her 10. ağır yük, aralarda rüzgâr, viraj, kalabalık (`CESIT`). Geçilen bölüm sıradakini açar, yıldızlar `save.yildiz` içindedir.
- Bölümlerin yanında bitmeyen Sonsuz koşu da durur ve kendi rekoru vardır. Durakta yük teslim edilir (puan, para), sonra yol hızlanır, manzara ya da günün vakti değişir. Hiçbir tur boşa gitmez.
- Tur sonunda sandık açılır, para saçılır, sayaç ve para sesi birlikte döner.
- Menüde ayarlar dişlisi, mola ekranında aynı düğmeler: ses, müzik, titreşim.
- Akıcılık görüntüden önce gelir: koşarken model kurulmaz (`UC.hazirla` menüde kurar), uzak parçalar gölgeye girmez, zemin deseni hızla orantılı bulanır, gölge kapatılırken ışık sayısı değişmez. Ayarlar ekranı son turun kare hızını gösterir.
- Oyunun mantığı kısa tur, sürekli gelişme: basar basmaz koşu (sapan, fırlatma yok) ve yolda para → sandık → Topla → ana ekranda üç kart (Denge, Tutuş, Kazanç; `ANA`) → yeniden. İlk yükseltmeler ucuz, her tur sonrası bir şey alınabilmeli. Her oyunun seviyesi ve hedef durağı var. Bilet, bekleme süresi, zorunlu reklam yok. Başka oyunun çizimi, adı ya da karakteri kopyalanmaz.
- Sayfa hiçbir dokunuşla yakınlaşmaz (çift dokunuş, iki parmak).
- Kamera sarsılmaz (çarpınca da), açısı yalnız yavaşça değişir.
- Koşarken zıplama yok: Dengo ve araç dümdüz akar. Adım evresi birikerek hesaplanır (zaman × hız yazılırsa titrer).
- Araç yok, Dengo hep kendi ayağıyla gider (Köy'de el arabasını iter, Trafik'te paketleri önünde, kucağında taşır; yük Dengo'yu örtmez). Para Mağaza'da koşuyla ilgili şeylere harcanır: ayakkabı, paten, kaykay, tekerlekli kayak (`AYAK`), turbo (`TURBO`). Her alınan şey ekranda görünmeli ve hissedilmeli.
- iPhone tarayıcısı titreşime izin vermez; orada titreşim düğmesi gizlidir.
- Müzik neşeli Batı tarzı oyun müziği: majör, ukulele, marimba, ıslık, alkış. Doğu makamı, darbuka, zil, klarnet süslemesi istenmiyor.

- Kasalar yolu kapatmaz: kule belli yüksekliği aşmaz, arkasında kalan engel kırmızı ünlemle görünür.
- Dört oyun: Köy yolu (kasa), Çarşı (çay tepsisi), Trafik (sırtta paket), Düğün (pasta, altın toplanır). Tek parmak ve denge kuralı hiç değişmez; yük ve yer değişir. Zorluk azar azar artar.
- Para yalnız oyunda kazanılır, gerçek para yok. Kayıt anahtarı `devrilmesin1`, eski kayıtlar bozulmamalı.

- Uçan halı: tuşla kısa süre uçulur, engele takılmaz. Yolda ara sıra çıkar, Mağaza'de oyun parasıyla alınır (`HALI`, `js/veri.js`).

## Dosyalar
- `js/veri.js` dünyalar, zorluk eğrisi ve güçlendirmeler; `js/oyun.js` kurallar, kontrol, çizim, ses; `stil.css` ekranlar
- `js/uc.js` dört dünyanın 3D sahnesi (three.js, `lib/`), `js/modeller.js` 3D modeller; yalnız çizer, kural içermez. `js/cevre.js` yol kenarları ve zeminler. Ölçü Çarşı'dır: dolu ama düzenli kenar, dokulu zemin, iki yandan çerçevelenen yol; küçük dağınık süs ve çiçek konmaz. 3D açılamazsa oyun 2D çizime döner. Hareketli nesne sayısı az tutulur, dükkânlar tek geometride birleşir
- `js/gok.js` gökyüzü ve bütün ışığın tek kaynağı: saatler (`S0`: gündüz, ikindi, akşam, alaca, gece), arka plan (tepe, dağ, deniz, şehir), bulut, güneş ve ay. Güneşin yönü, gölge, ortam ışığı (`ortam`), sis, uzakların rengi ve yansıma hep buradan gelir; ışığı değiştirmek için yalnız buradaki sayılar oynanır, başka yere ayrı ışık konmaz. Güneş önde görünüyorsa ışık da önden gelir. Yolun bittiği çizgiye gök `uEg` açısıyla oturur
- `js/efekt.js` görüntü efektleri: kabartma, sis, ıslak yol yansıması, ışık haleleri, dokunma gölgesi, çim, yağmur, huzme, yerdeki ışık havuzu, ıslak yolda ışık yansıması, gece Dengo'nun feneri, katı cisim, seken ışık, renk ayarı, sığ suda kırılma, yapraklarda rüzgâr, kıvılcım, duman ve toz, Trafik'te camların arkasında odalar. Tam ekran geçiş (post-processing) eklenmez; yavaş telefonda önce netlik, sonra süsler (`az`), sonra gölge düşer. Trafik'te gece yağmur yağar
- `js/ses.js` müzik ve efekt çalar; `ses/` dosyalarını `araclar/muzik.py` üretir (özgün beste, hazır kayıt yok). Ses değişince `ses.js` içindeki `?v=` de artar
- `test/oyun.test.js` dört oyunu insana benzeyen oyuncuyla tarayıcısız oynatıp zorluğu ve kuralları denetler
- Kurulum ya da derleme adımı yok, düz HTML ve JavaScript.

## Yayın
1. Yeni dalda çalış, bitince `main` dalının son halini al.
2. `node test/oyun.test.js` sorunsuz bitmeli.
3. JavaScript ya da stil değiştiyse `index.html` içindeki `?v=` sayısını ve menüdeki "Sürüm" yazısını birlikte artır. Kullanıcıya linki sonuna `?s=<sürüm>` ekleyerek ver, yoksa telefon eski sayfayı gösterebilir.
4. `main` dalına birleştir. `--force` kullanma; bozulursa `git revert`.
5. Şifre, anahtar, kişisel bilgi koyma. Önbellek işçisi (service worker) ekleme.

## Yön kararı (28 Aralık 2026)
- Asıl oyun budur: yoldan kasa, çay, paket topla, **yük arttıkça dengede tut**. Kayma denemesi (`kayma/`) bırakıldı, ana oyuna karıştırılmaz.
- Denge gerçek terazidir (`DENGE`, `TER`, 29 Aralık'ta kullanıcı tarif etti, dört oyunda aynı): dururken ve yavaş kayarken hiç bozulmaz; hızlı sağa geçilirse yük sola, hızlı sola geçilirse sağa düşer. Sola düşerken sola gidip altına girilir ve toparlanır; fazla hızlı girilirse bu kez sağa yatar. Çok hassastır, yük ve bölüm arttıkça güvenli hız düşer. Kendi kendine sallanma, otomatik düzelme ve ters yana kaçınca düzelme EKLENMEZ (denendi, saçma bulundu). Yalnız adı yazan bölümlerde rüzgâr ve viraj yükü iter. Ekrandaki ok altına girilecek yönü gösterir. Sınav bu kuralları tek tek dener.
- Yük `DEV` kadar yatınca devrilir ve durduğu yerden, yattığı yana doğru düşer; ortaya ışınlanıp havaya fırlamaz. Dengelemeyen oyuncu belirgin biçimde kötü skor yapmalı, sınav bunu ölçer.
- Dengo eski ayakkabıyla koşarak başlar; paten, kaykay ve turbo sonradan parayla alınır, hazır verilmez.
- Kule devrilince yükün hepsi düşer ve üç candan biri gider. Puan taşınan yükten gelir; 10, 15, 20 yükte çarpan artar (`KULE`).

## Görüntü kararı (28 Aralık 2026)
- Kullanıcının ölçüsü: "bunu işi olan biri görse"; küçük bir ağaç bile sahte dursa göze batar. Birkaç denemede düzelmeyen şey yamanmaz, sökülüp baştan yapılır. Görüntü değişince kareler taze bir gözle (alt ajan) denetlenir.
- Kuş sürüsü ve kurdeleler sahte durduğu için kaldırıldı. Ağaç, çam, selvi, palmiye, başak tek tek yapraktan örülür (`kume`, `camG`, `palG`); araba yan kesitten çıkarılır (`kesit`).
- Malzeme köşe başına verilir: `mlz(put(...),pürüz,metal)`. Toplanan ve çarpılan şeyler gece seçilsin diye `ML`/`MP` malzemesini kullanır.
- Dengo yükü gerçekten tutar: eller her karede tutunma noktasına oturur (`tut`, `js/uc.js`; kol iki parçalı hesaplanır). Tepsi ve pasta başındaki bez simidin üstündedir, elleri kenarını kavrar; el arabasının kolunu, paket tahtasının kulpunu tutar. Pasta katları birbirinin üstünde durur, hiçbir yük havada kalmaz.
- Çarpılan nesne oyuncunun içinden geçmez, ileri ve yana savrulur. Ekranda aynı anda tek yazı durur.
- Eski kayma denemesi kendi kopyasını kullanır (`kayma/js/`), ana oyunun sürüm numarasıyla ilgisi yoktur.
