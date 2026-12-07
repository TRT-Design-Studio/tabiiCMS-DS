---
date: 2026-12-07
author: "@mucahitpuren"
branch: mucahitpuren/figma-uc-dosya
---

# Figma üç dosyaya ayrıldı, senkron ve tarama

## Ne yapıldı?
- Figma artık üç dosya: Design System (kütüphane olarak yayınlandı), Design Document (kesinleşen ekranlar, modül bazında sayfalar) ve Playground (ekranların denendiği dosya). Bağlantılar ve görevleri [NOW.md](../../NOW.md)'de.
- NOW.md: "Reference vs DS" revize maddesi kaldırıldı (komponentlerin hepsi sisteme dizildi), "Parked · Reference" bölümlerinin temizlikte kalktığı yazıldı. Design System'deki Playground sayfası artık sadece sisteme özel denemeler (komponent testi) için.
- `workflows/dokuman.md`: Examples için Playground ve Design Document dosyalarına bakılır. `cms/kararlar/001` ve `002`: ekran yerleri "Playground dosyası, Area 1 →" oldu.
- `figma senkron`: Figma ile `tokens/figma-ham.json` aynı (232 değişken, 72 yazı stili, 10 gölge; hash ile karşılaştırıldı). `tokens/` değişmedi.
- Üç dosyada salt okunur tarama:
  - Design System, 33 komponent sayfası: bağlanmamış renk yok (Icons'taki bayraklar hariç, beklenen). Stilsiz 11 yazı Link/Hover varyantlarında (alt çizgi yüzünden bilinçli). Card seti yayınlanmamıştı; Mücahit düzeltip yayınladı, artık bütün setler güncel.
  - Design Document: sadece DS kütüphanesi bağlı, yerel değişken/stil yok. Sayfalar şimdilik boş.
  - Playground: sadece DS kütüphanesi bağlı. Area 2 temiz. Area 1'de elle çizilmiş frame'lerde ~3.300 bağlanmamış renk, ~830 kenarlık, ~1.580 stilsiz yazı: "Orijinal" referans ekranları, Publish Management denemeleri, DS · Web 1444 / 1447, Deneme'deki Create Show versiyonlarının Sidebar ve Top Bar'ı.

## Alınan kararlar
- Referansla karşılaştırma bitti; Reference vs DS ve Parked · Reference frame'lerine gerek yok — bütün komponentler sistemde.

## Açık sorular
- Doküman şablonu (`rules/core/dokumantasyon/sablon.md`, korumalı) "Playground ekranları" diyor; artık hem sayfa hem dosya var. "Playground ve Design Document dosyalarındaki ekranlar" diye netleşsin mi?
- Playground Area 1'deki bağlanmamış değerler temizlenecek mi, yoksa denemeler olduğu gibi mi kalacak?

## Sıradaki adım
- Design Document ve Playground'da Assets panelinden kütüphane güncellemelerini (Card dahil) kabul etmek.
