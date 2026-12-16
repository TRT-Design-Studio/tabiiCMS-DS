# Create Show demo

**Bu klasör ne?** Show Dashboard'un (açılış ekranı) ve Create Show ekranının, bütün sekmeleriyle (Master, Languages, Country Based, Episodes, Trailers, Publish Management) çalışan prototipi. Product manager'lara akışı göstermek için yapıldı. Veri tabanı yok: her şey tarayıcının belleğinde durur, sayfa yenilenince baştan başlar.

**Nasıl açarım?**

1. Build'i çalıştır: `node interaction/build.mjs create-show-demo`
2. `interaction/layers/create-show-demo/index.html` dosyasını tarayıcıda aç (çift tıkla).

Bayraklar, küçük görseller ve yazı tipi internetten yüklenir; internet yoksa onlar görünmez, geri kalan her şey çalışır.

**Ne çalışıyor?**

- Açılış: demo Show Dashboard ile açılır, Sidebar kapalı (Rail) gelir. Create New yeni Show'u açar. Bir Show'un adına veya satır menüsündeki Edit'e basınca örnek Show o adla açılır. Üst çubuktaki "Show Dashboard" bağlantısı ve Sidebar'daki Shows listeye döner; kaydedilmemiş değişiklik varsa önce sorulur.
- Show Dashboard: Figma'daki "Show Dashboard" ekranı. 958 satır (Figma'daki 10 örnek tekrarlanır), arama, sayfalama, satır seçimi, Bulk Actions (seçim varken), satır menüsü (Edit, Publish / Unpublish, Delete), Content ID kopyalama. Filters ve Sort çalışmaz, bildirim çıkar.
- Tablo hücreleri: Show Two Line ve Interactive Link, Published In Slot ve Interactive True; diğerleri Interactive değil. Show sütununun en küçük genişliği 296 px ve kalan boşluğu o alır; diğer sütunlar içerikleri kadardır. Tablo ekrana sığmazsa yatayda kayar.
- Columns menüsü (Figma: "Shows · Columns · My view (editing)"): Default görünümü sabittir, sütunları değiştirilemez. My view'da sütunlar açılıp kapanır ve tutamaçtan sürüklenerek (ya da Alt + ↑ / ↓ ile) sıralanır; tablo hemen değişir, menü açık kalır. Show ve Actions kilitlidir. Reset to default My view'u varsayılan sütunlara döndürür.
- Yeni Show: önce sadece Master açık. Title boşken Save hata verir. İlk kayıttan sonra diğer sekmeler açılır. Başlık her zaman "Create Show" kalır.
- Durum: CMS durumu baştan Draft'tır, kayıttan sonra da Draft kalır. Sağ paneldeki durum düğmesi o anki durumu yazar ve menü açar; kayıttan önce pasiftir. Draft'ta menüde Publish ve Delete, Published'da Unpublish, Unpublished'da Publish ve Delete var.
- Salt okunur: Published veya Unpublished içerikte bütün alanlar kilitlidir, üstte uyarı çıkar ve Save düğmesi Edit olur. Edit'e basınca içerik Draft'a düşer.
- Version seçeneği kaldırıldı: Master tek bölüm düzeniyle (eski Version 2), Country Based çoklu seçimle (eski Version 1) çalışır.
- Master: soldan seçilen bölümün kartı tek başına görünür. Bölümler ve alan yerleşimi Figma'daki "Create Show · Master" referans ekranından: Primary Information, Media & Visual Assets, Classification, Promotion, Access & Rules, Credits, Audio & Subtitles, SEO & Discovery (toplam 35 alan). Cast, Audio ve Subtitles satır satır eklenen listelerdir: satır eklenir, silinir, tutamaçtan sürüklenerek veya tutamaçtayken ↑ / ↓ ile sıralanır.
- Languages: Turkish seçili açılır; kart başlığı dil adı olmadan "Primary Information". Dil durumu menüsü; düzenlenen dil Draft olur.
- Country Based: Master / Languages sekmeleri. Languages'ta Master dili (Türkçe) yoktur; dil seçimi ve o dilin bu ülkedeki durumu yan yanadır. Çoklu seçim, en üstte görünen bütün ülkeleri (Edited'da düzenlenenleri) seçen onay kutusu, farklı değerlerde "Mixed".
- Episodes ve Trailers: Bulk Import ve Create new episode / trailer düğmeleri kart başlığının sağında. Örnek veri: 14 bölüm, 6 fragman (yeni Show ilk kayıtta da alır). Tablo Figma'daki Table code layer'ı (`interaction/pages/table`) ile aynı: Published In ikonları, Last Updated, satır seçimi Checkbox hücresiyle. Arama, sezon filtresi, sayfalama, toplu işlemler, satır menüsü, Content ID kopyalama.
- Görseller (Master, Languages, Country Based): `file-upload` ile aynı Upload komponenti. Dosya sürükleme, Upload ve AssetHQ çalışır; yükleme taklittir, dosya bir yere gönderilmez. Rozet alanın istediği oranı yazar (Main 16:9, Cover 3:1, Mobile Cover 4:3; Vertical Image with Logo ve Show Logo Figma'daki gibi 16:9); başka oranda görsel gelirse sarıya döner. Alanlar yan yana en çok iki tane, üçüncüsü alta düşer. Salt okunur içerikte kilitlidir. Cancel görselleri de son kayda döndürür.
- Publish Management: ilk girişte sadece bütün ülkelere tarih verilen kart var; Apply tarih girilene kadar pasif. Apply'dan sonra kart kaybolur, Countries tablosu gelir: filtre sekmeleri (All, Published, Unpublished, No dates) ve yanında dar arama. Seçim yokken Remove dates ve Date Selection pasif; Date Selection seçilen ülkeler için tarih penceresi açar. Takvimde gün seçtikten sonra dışarı tıklamak da tarihi kaydeder. Country, Available ve Status sütunları sıralanabilir (her kıtanın içinde); Premiere yayın başlangıcından farklıysa Available'da ikinci satırda görünür.
- Save ve Cancel: Cancel son kayda döner.
- Sidebar: `interaction/reference/sidebar` ile aynı; demo açılınca kapalıdır (Rail); tutamacı sürükleyince, üst çubuktaki düğmeyle veya ⌘B / Ctrl+B ile Rail'e daralır veya açılır, içerik genişler.
- Üst çubuktaki **Demo** düğmesi: örnek Show'u (Kış Masalı, yayında) yükler, yeni Show başlatır, tabii onayını taklit eder.

**Bilerek çalışmayanlar:** Create new episode / trailer, Bulk Import, Preview, bölüm düzenleme ve menüdeki diğer sayfalar. Bunlara basınca bir bildirim çıkar.

**Öneri olan yerler:** Seçeneklerdeki değerler (lisans, kategori, yaş sınırı, özel etkinlik, oyuncu, ses ve altyazı türü…) örnek veridir; Figma'da değerleri yok.

**Dosyalar:** `page.json` (komponentler), `page.js` (ekranlar ve akış), `page.css` (CMS iskeleti: Sidebar, Top Bar, Page Header, sağ panel; Sidebar'ın yapısı ve hareketi referanstan). Komponentlerin kendisi `TDS.render` ile çizilir; değerleri spec ve token'lardan gelir.
