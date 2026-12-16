# Menajer Masası 2000/01

Tarayıcıda oynanan, metin tabanlı bir futbol menajerlik oyunu. 2000/01 Türkiye ligi kadrolarıyla 18 kulüp; 5 büyük lig ile Hollanda, Portekiz, İskoçya, Belçika, Yunanistan, Rusya, Ukrayna, Arjantin ve Brezilya'dan 120'den fazla kulüp ve 3.000'den fazla gerçek oyuncu. Güç değerleri, potansiyeller ve mali rakamlar tahminidir.

## Oynamak
`index.html` dosyasını tarayıcıda açmak yeterli; sunucu ya da kurulum gerekmez. Kayıt tarayıcının yerel depolamasında tutulur.

## Geliştirme
- `src/engine.js` maç motoru: bölge tabanlı simülasyon, xG modeli, oyuncu karar mekanizması, AI taktik seçimi; tüm ayarlar dosya başındaki `EP` nesnesinde.
  Topa sahip oyuncu her an pas (geri, yan, ileri, uzun, oyun yönü değiştirme, ara pas), şut, orta, dripling, boş alanda top sürme, topu tutma ve uzaklaştırma seçeneklerini değerlendirir. Fayda = başarı olasılığı × sonraki pozisyonun değeri − başarısızlık olasılığı × rakibe verilen tehlike. Pozisyon değerleri sabit tablo değildir; maçtaki iki takımın kadrosu, dizilişi ve talimatlarıyla her 15 dakikada (ve kadro/taktik değişince) yeniden çözülür. Seçim softmax ile yapılır; belirsizliği oyuncunun görüş, soğukkanlılık ve pozisyon alma özellikleri belirler.
- `src/game.js` oyun akışı ve arayüz
- `src/data.js` Türkiye ligi kadroları
- `src/euro_raw.txt`, `src/euro2_raw.txt` yabancı lig kadroları (kaynak: statscrew.com sezon başı kadroları); `python3 src/mkeuro.py` ile `src/euro.js` üretilir
- `python3 build.py` kaynakları `index.html` içine yerleştirir

## Testler
Playwright (Chromium) gerekir: `pip install playwright && playwright install chromium`.
- `python3 tests/realism.py` 2000/01 Süper Lig ve genel futbol istatistiklerine karşı 32 ölçü
- `python3 tests/batch.py genel guc taktik ozellik kirmizi kondisyon --n 10000` toplu simülasyon: skor dağılımı, iç saha avantajı, favori/sürpriz oranları, talimat başına artık puan, özellik etkileri, kırmızı kart ve yorgunluk etkisi
- `python3 tests/exploit.py --rep 6 --rand 50` sabit taktik setlerinin maça göre AI seçimine karşı taranması
- `python3 tests/tune.py 300 150` karar eğilimlerinin istatistik hedeflerine kalibrasyonu
Maçlar tohumludur (`M.seed`); aynı tohumla aynı maç tekrar üretilir.
