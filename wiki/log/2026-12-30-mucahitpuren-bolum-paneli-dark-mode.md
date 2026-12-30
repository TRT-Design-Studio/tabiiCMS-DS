---
date: 2026-12-30
author: "@mucahitpuren"
branch: mucahitpuren/create-show-turleri
---

# Create Show demosu: bölüm paneli ve Light / Dark

## Ne yapıldı?

- Bölüm, fragman ve video sağdan açılan panelde oluşturulup düzenleniyor. İçi Show ile aynı iskelet; kendi Save'i, yayın durumu ve yorumları var.
- Video, Insert from MAM penceresinden (örnek liste) seçiliyor.
- Yeni Show boş bölüm ve fragman listesiyle başlıyor.
- Schedule'da bütün kıtalar kapalı açılıyor.
- Üst çubuğun sağına Light / Dark düğmesi eklendi. Renkler token'ların Dark değerleri.
- Denemeler ayrı bir v2 kopyasında yapıldı, sonra asıl demoya taşındı ve kopya silindi. Kod: `interaction/pages/create-show-demo/`.
- Logo rengi artık asıl demoda token'a bağlı; Theme Lab'in kendi `page.css` dosyası bu yüzden silindi.

## Alınan kararlar

- Panel sayfanın %70'i kadar geniş; karartılmış alana tıklamak kapatmaz, X ve Escape kapatır.
- Bölüm oluşturmak için ayrı sayfa açılmaz, kullanıcı Show'dan ayrılmaz.

## Açık sorular

- Dar ekranda (yaklaşık 1180 px) uzun adlar panel başlığında kısalıyor: başlık küçülsün mü, iki satır mı olsun?
- Bölüm ve fragmanın Country Overrides alanları varsayım.

## Sıradaki adım

- Paneli ve dark mode'u gezip revizeleri toplamak.
