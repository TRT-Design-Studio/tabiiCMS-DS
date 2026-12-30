---
updated: 2026-12-07
---

# Şu an neredeyiz?

> Bu dosya projenin **genel odağını** gösterir. Sadece odak değiştiğinde güncellenir. Günlük ilerleme `wiki/log/` klasörüne yazılır.

**Aşama:** Faz 2, komponent dokümantasyonu. Şablon hazır; Input, Select, Textarea, Form Field, Number Stepper, Phone Field, Buttons, Badges, Status & Tag, Menu, Sidebar, Tooltip, Labels & Helper, Datepicker, Tag Input, Checkbox & Radio, Filter Group, Divider, Breadcrumb, Pagination, Stepper, Page Header, Avatar, Media, Cards, Tabs, Table, List Item, Progress Bar, Trend, File Upload dokümante edildi ([ROADMAP.md](ROADMAP.md))

**Yeni iş kolu (2026-11-23): CMS yeniden tasarımı.** tabii CMS'i UI ve UX olarak baştan tasarlanacak. Çalışma alanı [cms/](cms/README.md): mevcut durumun kaynakları, modül analizleri, kararlar ve açık sorular. Komutlar: `cms: <soru>`, `cms incele: <modül>`, `cms karar: <konu>`.

## Bilinmesi gerekenler (geçici durum, kural değil)

- **Referansla karşılaştırma bitti (2026-12-07).** Bütün komponentler sisteme dizildi; "Reference vs DS" gibi karşılaştırma frame'lerine artık gerek yok ve kaldırıldı. [Revize planı](wiki/raporlar/2026-10-20-komponent-revize-plani.md) geçmiş kaydı olarak duruyor.

- **Komponentler kendi sayfalarında.** Düzen Flowbite Pro'daki gibi: Components bölümünde amaca göre gruplar var. Büyük gruplar (Form, Navigation, Data Display) boş bir başlık sayfası ve altındaki `--- <Aile>` alt sayfalarından oluşur (Form → Input, Select, Datepicker…; Navigation → Sidebar, Top Bar, Divider…). Diğer gruplar (Buttons, Badges, Status & Tag, Menu, Tooltip, Page Header, Avatar, Media, Cards) tek sayfadır. Action Bar ve Toolbar komponent değil, elle kurulur. Boy ölçeği: Button 28/32/36/40 (hug), Input 32/36/40 (sabit, varsayılan 36), Avatar 28/32/40.
- **Status / Badge / Tag ayrımı anlama göre (2026-11-04).** İçeriğin durumu → Status (tek set; Interactive açıkken chevron + hover). Arayüzde dikkat çekme → Badge Count, Badge Dot, Badge Label. Kullanıcının eklediği içerik verisi → Tag (Static, Removable, Link; Default, Hover, Disabled; Static için Read-only). Eski Badge, Status/Select ve Status Dot silindi.
- **Documentation Draft, Badge ve Input deneme sayfaları silindi (2026-11-11).** Görsel dil için dokümante edilmiş bir sayfaya bak (ör. `↪︎ Input`).
- **Üç Figma dosyası var (2026-12-07).**
  - [Tabii CMS – Design System](https://www.figma.com/design/xdSquxB9G5GHgAe4s3QTho/Tabii-CMS---Design-System): Foundations ve komponentler, dokümanlarıyla. **Kütüphane olarak yayınlandı (publish).** Diğer iki dosya komponentleri buradan instance olarak alır; bir komponent burada değişip yeniden yayınlanınca diğer dosyalar güncellemeyi kabul eder. Bu dosyadaki ekranların çoğu temizlendi, işe yarayanlar Playground dosyasına taşındı. Dosyadaki **Playground sayfası** artık sadece sisteme özel denemeler için (komponent testi gibi).
  - [Tabii CMS – Design Document](https://www.figma.com/design/sgBRUyzwQsNw0WB9trug3B/Tabii-CMS---Design-Document): kesinleşen CMS ekranları. Sayfalar modüle göre: Show (Series, Movies, Live Event), Video (Episode, Single Video, Trailer-Clip-Up), Livestream.
  - [Tabii CMS – Playground](https://www.figma.com/design/SIMqOc48Mfj0DPrPE0AvTw/Tabii-CMS---Playground): ekranların denendiği dosya, ara versiyonlar burada. Eski Design System → Playground sayfasındaki bölümler (Overview, Shows, Create Show, Revizeler, Show Test, Publish Management denemeleri) Area 1'de; Overview, Show Dashboard ve Create Show ekranlarının versiyonları Area 2'de. Web 1440, tablet 768, mobil 375.
- **Foundations sayfaları:** Colors, Typography, Spacing, Layout Grid (boş, karar bekliyor: muhtemel kırılımlar 1440 / 768 / 375), Icons, Borders, Shadows, Ratios. Eski "Shadows & Borders" ikiye ayrıldı. Sayfaların solundaki "Parked · Reference" bölümleri temizlikte kaldırıldı (2026-12-07).
- **Dokümantasyon başladı (2026-11-10).** Her komponent kendi sayfasında dokümante edilir, ana set dokümanın Component Sets frame'inde durur. Komut: `dokuman: <sayfa>`, şablon: [rules/core/dokumantasyon/sablon.md](rules/core/dokumantasyon/sablon.md). İlk dokümante edilen: Input.
- **Storybook ve video rafta (2026-11-10).** `spec.md` kayıtları yine yazılır. Çalışan komponentler `interaction/` ile code layer olarak üretilir ve dokümandaki Interaction frame'ine elle yapıştırılır ([interaction/README.md](interaction/README.md)).
- **Dokümanların Overview frame'indeki Introduction (video) frame'i bilinçli olarak gizli.** Video sonra açılacak bir özellik. Açma, silme.
- **Komponent adlarında eğik çizgi yok (2026-11-10).** "Nav Item", "Table Cell", "Badge Count" gibi; alt komponentler de ana adla boşlukla yazılır.
- Token'lar Figma'dan `figma senkron` ile alınır, elle düzenlenmez. Figma adı → class tablosu: [tokens/esleme.md](tokens/esleme.md)
- Design System dosyasının ilk taraması: [wiki/raporlar/2026-10-14-figma-ilk-tarama.md](wiki/raporlar/2026-10-14-figma-ilk-tarama.md)

## Sıradaki işler

1. Faz 2: kalan komponent sayfalarını `dokuman: <sayfa>` ile tek tek dokümante etmek. Bitenler: Input, Select, Textarea, Form Field, Number Stepper, Phone Field, Buttons, Badges, Status & Tag, Menu, Sidebar, Tooltip, Labels & Helper, Datepicker, Tag Input, Checkbox & Radio, Filter Group, Divider, Breadcrumb, Pagination, Stepper, Page Header, Avatar, Media, Cards, Tabs, Table, List Item, Progress Bar, Trend, File Upload. Top Bar ve Rich Text Editor eksikleri tamamlanınca dokümante edilecek.
2. Yeni dokümante edilen sayfalara `interaction: <sayfa>` ile code layer üretip Interaction frame'ine yapıştırmak. Etkileşimi olan bütün dokümante sayfaların code layer'ı hazır ve Figma'ya yapıştırıldı (2026-11-23).
3. İlk kuralların yazılması (Mücahit'ten gelecek)
4. Ekip arkadaşlarının (`@aysemioki`, `@merveeceylaan`) [README](README.md)'deki "ilk kez" adımlarıyla kurulum yapması
5. Ayşe ve Merve kendi 2FA'larını açınca organizasyonda 2FA zorunluluğunu açmak: [github-kurulumu.md](rehber/yonetici/github-kurulumu.md), Adım 1
6. **CMS yeniden tasarımı:** Modülleri tek tek incelemek (`cms incele: <modül>`; Show bitti, sırada Video, Row, Page Item), [açık soruları](cms/sorular.md) ekiple cevaplamak, sonra kararlar.

## Açık kararlar

- Komponentlerin ekip varsayılan boyutu: Input için Medium (Figma panelden Small ekliyor). Button, Icon Button, Split Button (Figma: XSmall), Status ve Tag (Figma: Small) için karar bekleniyor.
- Storybook yayını rafta; plan değişirse yeniden konuşulacak.
