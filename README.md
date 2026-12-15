# Menajer Masası 2000/01

Tarayıcıda oynanan, metin tabanlı bir futbol menajerlik oyunu. 2000/01 Türkiye ligi kadrolarıyla 18 kulüp; 5 büyük lig ile Hollanda, Portekiz, İskoçya, Belçika, Yunanistan, Rusya, Ukrayna, Arjantin ve Brezilya'dan 120'den fazla kulüp ve 3.000'den fazla gerçek oyuncu. Güç değerleri, potansiyeller ve mali rakamlar tahminidir.

## Oynamak
`index.html` dosyasını tarayıcıda açmak yeterli; sunucu ya da kurulum gerekmez. Kayıt tarayıcının yerel depolamasında tutulur.

## Geliştirme
- `src/game.js` oyun motoru ve arayüz
- `src/data.js` Türkiye ligi kadroları
- `src/euro_raw.txt`, `src/euro2_raw.txt` yabancı lig kadroları (kaynak: statscrew.com sezon başı kadroları); `python3 src/mkeuro.py` ile `src/euro.js` üretilir
- `python3 build.py` kaynakları `index.html` içine yerleştirir
