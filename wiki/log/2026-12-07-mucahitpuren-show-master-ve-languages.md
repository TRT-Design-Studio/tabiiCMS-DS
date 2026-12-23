---
date: 2026-12-07
author: "@mucahitpuren"
branch: mucahitpuren/figma-uc-dosya
---

# Create Show: Master yeniden kuruldu, Languages için dil başlığı denemeleri

## Ne yapıldı?
- **Master ekranı canlı siteden yeniden kuruldu.** Playground dosyası, Area 2 → "Create Show · Master · Version 1". Canlı test sitesindeki Series → Create → Master sekmesinde görünen alanlar alındı. Sitede gizli olan etiketler (PG Code, Color, Kantar Id, Main Vertical Trailer, Trailers & More, Package, Last Video Edit) ekrana konmadı.
  - Solda bölüm gezintisi (8 bölüm, sayaçlı), sağda 8 kart: Primary Information, Media & Visual Assets, Classification, Promotion, Access & Rules, Credits, Audio & Subtitles, SEO & Discovery. Genel ilerleme "26/35 fields complete".
  - Cast, Audio ve Subtitles birer liste: sütun başlıkları bir kez yazılır, satırda sürükleme tutamacı ve silme var, altta "Add …" butonu.
  - Satır düzeni: bir satırda ya iki alan yan yana ya da tek alan tam genişlikte; yarısı boş satır yok. Her kartta zorunlu/en önemli alan en üstte (ör. Main Image with Logo tam genişlikte en üstte).
  - Tarama: bağlanmamış renk, kenarlık, boşluk veya stilsiz yazı yok; bütün instance'lar Design System kütüphanesinden.
- **Languages için dil başlığı denemeleri.** Sol panelden dil durumu değiştirme beğenilmedi; buton sağa, seçili dilin başlığına taşınacak. Mobbin'de örneklere bakıldı (Shopify Translate & Adapt, Zoho CRM, Productboard, Deputy, Customer.io). Playground dosyası, Area 1 → Revizeler bölümünde "Languages - Final" frame'inin üç kopyası:
  - **A · Object header:** kartların üstünde çerçevesiz başlık (dil adı, kod, durum, "Publish English" ve "…"), altında bilgi satırı ("Hidden on tabii in English").
  - **B · Status in sidebar:** sağ paneldeki STATUS bloğu ikiye ayrıldı: SHOW ve ENGLISH. Dilin butonu ENGLISH altında; içerikte sadece dil adı ve bilgi satırı.
  - **C · Tinted header band:** A ile aynı içerik, açık gri bantta.
  - Üçünde de: sol paneldeki dil durum etiketleri salt okunur (Interactive kapalı), Show butonu "Unpublish show" adını aldı.

## Alınan kararlar
- Main Trailer, Media & Visual Assets kartının en altında kalıyor — video alanı, görsellerle birlikte daha anlamlı (sitede Channel'ın altında; Mücahit'in onayı bekleniyor).
- Badge, Badges ve Exclusive Badge tek "Badges" alanında — PRD kuralı.
- Kart içinde kart yok — alt gruplar alt başlık ve boşlukla ayrılır; dil başlığı da kart değil, kartların üstündeki başlık.
- Yayın butonları kapsamını adında söyler ("Publish English", "Unpublish show") — iki yayın butonu birbirine karışmasın.
- Dil yayından kaldırma anahtar (toggle) değil buton olur — geri alınması zor bir işlem, onay ve neden notu istenebilir.

## Açık sorular
- Languages için A, B, C'den hangisi? (Önerim B: Show ve dil durumu aynı panelde alt alta, form genişliği değişmiyor.)
- Main Trailer Media kartında mı kalsın, sitedeki gibi Channel'ın altına mı?
- Master: görsel oranları (hepsi 16:9 görünüyor), Offline Watch Validity Period'un birimi, Display Title bilgi ikonunun metni.
- Design System'e önerilen komponentler: tekrarlanan liste (repeater), Switch, Form Field'da Tag Input / Number Stepper / Upload kontrolleri, Form Section (alt başlıklı grup), Context Header (dil/ülke başlığı).
- Revizeler bölümü yeni frame'lere göre yeniden boyutlandırıldı; bölümün kenarlarına bir bakmak gerekiyor.

## Sıradaki adım
- Mücahit'in Master revizelerini uygulamak.
- Languages için seçilen yönü işlemek ve [cms/kararlar/001](../../cms/kararlar/001-show-languages-ve-country-based.md)'e yazmak. Çizilmeyenler: kaydırınca yapışık başlık, yayından kaldırma onay penceresi.
