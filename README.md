# Menajer Masası 2000/01

Tarayıcıda oynanan, metin tabanlı bir futbol menajerlik oyunu. 2000/01 Türkiye ligi kadrolarıyla 18 kulüp; İngiltere, İspanya, İtalya, Almanya ve Fransa liglerinden 94 kulüp Avrupa kupalarında rakip ve transfer piyasasında. Oyuncu isimleri gerçektir, kulüp isimleri değiştirilmiştir; güç değerleri ve mali rakamlar tahminidir.

## Oynamak
`index.html` dosyasını tarayıcıda açmak yeterli; sunucu ya da kurulum gerekmez. Kayıt tarayıcının yerel depolamasında tutulur.

## Geliştirme
- `src/game.js` oyun motoru ve arayüz
- `src/data.js` Türkiye ligi kadroları
- `src/euro_raw.txt` yabancı lig kadroları (kaynak: statscrew.com sezon başı kadroları); `python3 src/mkeuro.py` ile `src/euro.js` üretilir
- `python3 build.py` kaynakları `index.html` içine yerleştirir
