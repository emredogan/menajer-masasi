# Menajer Masası 2000/01

Tarayıcıda oynanan, metin tabanlı bir futbol menajerlik oyunu. 2000/01 Türkiye ligi kadrolarıyla 18 kulüp; 5 büyük lig ile Hollanda, Portekiz, İskoçya, Belçika, Yunanistan, Rusya, Ukrayna, Arjantin ve Brezilya'dan 120'den fazla kulüp ve 3.000'den fazla gerçek oyuncu. Güç değerleri, potansiyeller ve mali rakamlar tahminidir.

## Oynamak
`index.html` dosyasını tarayıcıda açmak yeterli; sunucu ya da kurulum gerekmez. Kayıt tarayıcının yerel depolamasında tutulur.

## Geliştirme
- `src/engine.js` maç motoru: bölge tabanlı simülasyon, xG modeli, oyuncu karar mekanizması, AI taktik seçimi; tüm ayarlar dosya başındaki `EP` nesnesinde.
  Topa sahip oyuncu her an pas (geri, yan, ileri, uzun, oyun yönü değiştirme, ara pas), şut, orta, dripling, boş alanda top sürme, kaleye koşu, topu tutma ve uzaklaştırma seçeneklerini değerlendirir. Fayda = başarı olasılığı × sonraki pozisyonun değeri − başarısızlık olasılığı × rakibe verilen tehlike. Pozisyon değerleri sabit tablo değildir; maçtaki iki takımın kadrosu, dizilişi ve talimatlarıyla her 15 dakikada (ve kadro/taktik değişince) yeniden çözülür. Seçim softmax ile yapılır; belirsizliği oyuncunun görüş, soğukkanlılık ve pozisyon alma özellikleri belirler.
  **Yerel geometri (karar anında):** Bölge modeli korunur. Karar anında 22 oyuncunun metre cinsinden konumu kurulur: takım şekli ve talimatlar, top sahibine kapanan savunmacı, adam adama yakın alan savunması, kontra atakta şekline geri koşan savunma. Seçenekler bu konumlarla değerlendirilir:
  - her takım arkadaşına ayrı ayrı pas: ayağa ya da önündeki boşluğa, pas koridorunu kesebilecek savunmacılar (topa yetişme süresi), isabet, kontrol ve ofsayt riski;
  - boş alanda top sürme ve adam geçme ayrı aksiyonlardır; top sürme yalnızca kimsenin yetişemediği serbest koridorda mümkündür;
  - kaleye koşu ve kaleciyle karşı karşıya kalma;
  - mesafe ve açıdan xG, şut açısını kapatan savunmacılar.

  Varılacak pozisyonun değeri, savunmacıların o ana kadar yaklaşacağı yerle ve bir adım ileri bakışla tahmin edilir. Adımlar ayrıdır: gerçek fırsat (geometri) → fark etme (görüş) → karar (fayda + karar kalitesi) → uygulama (teknik, hız, pas). Pozisyon değer tablosu motorun kendi maçlarından öğrenilir (`tests/fitw.py`). Canlı maç ekranı öne çıkan anlarda motorun değerlendirdiği konumları kullanır.
  Değer tabloları iki savunma durumu için çözülür: yerleşik ve geçişte dağınık. İleri oyun geçiş üstünlüğünü korur; geri/yan pas ve topu bekletme savunmaya yerleşme zamanı verir. Ceza sahasında sırtı dönük top alan oyuncu önce dönmelidir. Şut penceresi baskıyla ve dar açıda kapanır ve aynı durumda (adam geçmeden) kalıcıdır. Orta alan oyuncu kafa vuruşu ile topu kontrol etmeyi karşılaştırır.
- `src/game.js` oyun akışı ve arayüz
- `src/data.js` Türkiye ligi kadroları
- `src/euro_raw.txt`, `src/euro2_raw.txt` yabancı lig kadroları (kaynak: statscrew.com sezon başı kadroları); `python3 src/mkeuro.py` ile `src/euro.js` üretilir
- `python3 build.py` kaynakları `index.html` içine yerleştirir

## Testler
Playwright (Chromium) gerekir: `pip install playwright && playwright install chromium`.
- `python3 tests/realism.py` 2000/01 Süper Lig ve genel futbol istatistiklerine karşı 32 ölçü
- `python3 tests/batch.py genel guc taktik ozellik kirmizi kondisyon --n 10000` toplu simülasyon: skor dağılımı, iç saha avantajı, favori/sürpriz oranları, talimat başına artık puan, özellik etkileri, kırmızı kart ve yorgunluk etkisi
- `python3 tests/exploit.py --rep 6 --rand 50` sabit taktik setlerinin maça göre AI seçimine karşı taranması
- `python3 tests/seasons.py --seasons 500 --procs 2 [--json out.json]` çok sezonlu simülasyon: şampiyon/ikinci/son puanı, puan dağılımı, gol, iç saha/deplasman, gol kralı, penaltı golü; ortalama, standart sapma, yüzdelikler ve uç değerler; güç farkına göre favori/sürpriz oranları; şampiyonluk dağılımı. Gerçek değerler `tests/ref_seasons.json` (1999/00 ve 2001/02 kalibrasyon, 2000/01 doğrulama sezonu)
- `python3 tests/geo_scenarios.py [--n 300] [--log]` 8 konum senaryosu (önü açık forvet, kaleciyle karşı karşıya, boştaki arkadaş, bire bir kanat, baskı altında stoper, sırtı dönük forvet, sayısal üstünlüklü kontra, açısı kapalı şut): seçim dağılımı, seçenekler, başarı olasılıkları, faydalar, elenen seçenekler ve seçimin nedeni
- `python3 tests/fitw.py [tur] [maç]` pozisyon değer tablosunu motorun kendi maçlarından öğrenir
- `python3 tests/decisions.py [--n 120] [--grep bant3]` karar senaryoları: durumlara (mevki, bölge, baskı, geçiş) göre seçim dağılımı ve futbol açısından beklenen davranış kontrolleri (ör. geçişte hücumcu ileri oynar, ceza sahasında forvet çoğunlukla şut çeker)
- `python3 tests/tune.py 300 150 [başlangıç.json]` karar eğilimlerinin ve mekanizma parametrelerinin istatistik hedeflerine kalibrasyonu (ortak rastgele sayılarla yerel arama)
Maçlar tohumludur (`M.seed`); aynı tohumla aynı maç tekrar üretilir.
