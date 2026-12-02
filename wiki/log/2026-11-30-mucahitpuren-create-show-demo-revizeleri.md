---
tarih: 2026-11-30
kullanici: mucahitpuren
konu: Create Show demosu revizeleri
---

# Create Show demosu revizeleri

- Başlık her zaman "Create Show" kalıyor; kayıttan sonra üstte çıkan "Shows" yazısı kaldırıldı.
- CMS durumu baştan Draft geliyor ve kayıttan sonra da Draft kalıyor. Sağ paneldeki düğme o anki durumu yazıyor ve menü açıyor; ilk kayıttan önce pasif. Menüde Draft'ta Publish ve Delete, Published'da Unpublish, Unpublished'da Publish ve Delete var. Published'da yalnızca Unpublish olması bizim kararımız; kullanıcı burayı "kullanılamaz" diye tarif etti.
- Published ve Unpublished içerik salt okunur: alanlar kilitli, üstte uyarı çıkıyor, Save düğmesi Edit oluyor. Edit içeriği Draft'a düşürüyor.
- Sekme içi tasarım seçenekleri (Layout option: Version 1 / 2):
  - Master V1'de Media & Visual Assets soldaki gezintide, Primary Information'ın altında.
  - Master V2'de soldan seçilen bölümün kartı tek başına açılıyor.
  - Country Based V1'de çoklu seçim var.
  - Country Based V2'de tek ülke seçiliyor (Figma'daki ikinci ekran gibi).
- Country Based'e Master / Languages sekmeleri eklendi. Languages'ta Master dili (Türkçe) yok; dil seçiminin yanında o dilin ülkedeki durumu var. V1 listesinin en üstünde görünen ülkelerin hepsini seçen onay kutusu var.
- Languages sekmesi Turkish seçili açılıyor; kart başlığında dil adı yok.
- Episodes ve Trailers:
  - Tablo, Figma'daki Table code layer'ı ile aynı: Published In ikonları, Last Updated ve Checkbox hücresiyle seçim.
  - Bulk Import ile "Create new episode / trailer" kart başlığının sağında.
  - Örnek veri olarak 14 bölüm ve 6 fragman var.
- Publish Management:
  - İlk girişte sadece bütün ülkelere tarih verilen kart var; Apply tarih girilene kadar pasif.
  - Apply'dan sonra Countries tablosu geliyor. Filtreler All / Published / Unpublished / No dates; yanında dar bir arama var.
  - Remove dates ve Date Selection seçim yokken pasif.
  - Country, Available ve Status sütunları sıralanabiliyor; sıralama her kıtanın içinde.
  - Premiere farklıysa Available'da ikinci satırda görünüyor.
  - Takvimde dışarı tıklamak seçilen tarihi kaydediyor.
  - Coming soon kutusu ve saat dilimi notu kaldırıldı.
- SEO Description tam genişliğe alındı.
