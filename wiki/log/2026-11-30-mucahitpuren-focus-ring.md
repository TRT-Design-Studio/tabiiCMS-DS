---
tarih: 2026-11-30
kullanici: mucahitpuren
konu: Yazı alanlarına focus ring
---

# Yazı alanlarına focus ring

- shadcn/ui Input incelendi: odakta kenarlık `--ring` rengine döner ve dışarıya 3 px, bulanıklıksız bir halka (aynı rengin %50'si) eklenir; hatalı alanda halka kırmızının %20'si. Bizde sadece kenarlık `border/selected` oluyordu, halka yoktu.
- Figma'da `Themes` koleksiyonuna iki renk eklendi: `border/ring` (neutral/300 · neutral/700) ve `border/ring-danger` (red/200 · red/900). Şeffaf renk yerine aynı görünümü veren düz renkler seçildi; her zeminde aynı durur.
- Token üretimi gölgelerin rengini okumadığı (hep siyah yazdığı) için halka gölge stili değil, renk değişkeni olarak tanımlandı.
- Input, Select, Textarea, Tag Input ve Rich Text Editor'ün Focused varyantlarına Drop shadow (Spread 3, Blur 0, `border/ring`) eklendi; setlerin kırpması kapatıldı.
- Token senkronu: Figma ile repo karşılaştırıldı, fark sadece iki yeni değişken ve bir sıralama farkıydı; `tokens/` buna göre üretildi.
- Spec'ler v1.1.0: States tablosuna Ring sütunu ve "Focus ring" notu. Code layer stilleri Ring sütununu okuyor; odaktaki Error alanı `border/ring-danger` alıyor.
- Figma dokümanları (Input, Select, Textarea, Tag Input): sürüm v1.1.0, Changelog girişi, Focused açıklamaları, State Colors tablosuna RING sütunu, Specs notu. Rich Text Editor'ün dokümanı henüz yok.
- Bütün `interaction/layers/*/index.html` yeniden üretildi (yeni token'lar her sayfaya giriyor). Figma'daki code layer'lara API ile yazılamadığı için elle yapıştırılması gerekiyor.
- Odak kenarlığı ayrıldı: yeni `border/field-focus` (neutral/400 · Dark neutral/500). Input, Select, Textarea, Tag Input ve Rich Text Editor'ün Focused kenarlığı buna bağlandı. `border/selected` seçili öğelerde kalıyor (Radio, Tabs Underline, Section Nav Current, Upload); onlar değişmedi. Token senkronu Figma ile birebir eşleşti. Spec'ler, Figma dokümanları (State Colors, States, Changelog, Specs notu) ve bütün index.html'ler güncellendi.
- 22 sayfanın Interaction code layer'ına yeni index.html tarayıcıdan yapıştırıldı (Files → index.html → yapıştır → Cmd+S). Satır sayıları yerel dosyalarla aynı. Panoya kopyalarken `LANG=en_US.UTF-8` gerekiyor, yoksa Türkçe karakterler bozuluyor. `send_code_to_figma` yeni katman açıyor ve boyutu değiştirilemiyor; bu yüzden kullanılmadı.
- Figma Foundations: Colors v1.6.0 (Border tablosuna `border/field-focus`, `border/ring`, `border/ring-danger` satırları, Changelog, Overview sürümü; semantic renk sayısı 70). Borders v1.1.0: `border-2` kullanımından Input, Select, Textarea çıkarıldı, çünkü yazı alanlarının kenarlığı 1 px kalıyor ve odak halkayla gösteriliyor.
