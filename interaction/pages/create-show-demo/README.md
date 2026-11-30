# Create Show demo

**Bu klasör ne?** Create Show ekranının ve bütün sekmelerinin (Master, Languages, Country Based, Episodes, Trailers, Publish Management) çalışan prototipi. Product manager'lara akışı göstermek için yapıldı. Veri tabanı yok: her şey tarayıcının belleğinde durur, sayfa yenilenince baştan başlar.

**Nasıl açarım?**

1. Build'i çalıştır: `node interaction/build.mjs create-show-demo`
2. `interaction/layers/create-show-demo/index.html` dosyasını tarayıcıda aç (çift tıkla).

Bayraklar, küçük görseller ve yazı tipi internetten yüklenir; internet yoksa onlar görünmez, geri kalan her şey çalışır.

**Ne çalışıyor?**

- Yeni Show: önce sadece Master açık. Title boşken Save hata verir. İlk kayıttan sonra diğer sekmeler açılır, Show Draft olur.
- Sağ panel: Publish / Unpublish, CMS ve tabii durumu, Comments. Yayındaki bir Show'da bir alan değişince Show Draft'a döner.
- Master: bölüm gezintisi, sayaçlar, genel ilerleme, bütün alan tipleri (yazı, seçim, etiket, onay kutusu).
- Languages: dil seçimi, dil başına alanlar, Master değeri gri, dil durumu menüsü; düzenlenen dil Draft olur.
- Country Based: ülke arama, Edited filtresi, kıtalar, çoklu seçim, "Editing" seçimi (Master veya bir dil), farklı değerlerde "Mixed".
- Episodes ve Trailers: arama, sezon filtresi, sayfalama, satır seçimi, toplu işlemler, satır menüsü (Publish, Unpublish, Delete), Content ID kopyalama.
- Publish Management: bütün ülkeler seçili gelir, üstteki kartla tarih girme ve silme, "Mixed" tarihler, kıtalar, zamanlama filtresi.
- Save ve Cancel: Cancel son kayda döner.
- Sidebar: `interaction/reference/sidebar` ile aynı; tutamacı sürükleyince, üst çubuktaki düğmeyle veya ⌘B / Ctrl+B ile Rail'e daralır, içerik genişler.
- Sağ alttaki **Demo** düğmesi: örnek Show'u (Kış Masalı) yükler, yeni Show başlatır, tabii onayını taklit eder.

**Bilerek çalışmayanlar:** görsel yükleme (Upload komponenti bitmedi), Add episode / Add trailer, Bulk Import, Preview, bölüm düzenleme ve menüdeki diğer sayfalar. Bunlara basınca bir bildirim çıkar.

**Öneri olan yerler:** Master'daki Classification, Access & Rules, Credits ve SEO bölümleri Figma'da çizili değil; alanları staging'deki Series alanlarından gruplandı. Seçeneklerdeki değerler (lisans, kategori, yaş sınırı…) örnek veridir.

**Dosyalar:** `page.json` (komponentler), `page.js` (ekranlar ve akış), `page.css` (CMS iskeleti: Sidebar, Top Bar, Page Header, sağ panel; Sidebar'ın yapısı ve hareketi referanstan). Komponentlerin kendisi `TDS.render` ile çizilir; değerleri spec ve token'lardan gelir.
