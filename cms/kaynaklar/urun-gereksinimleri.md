---
kaynak: Ekibe gelen yeni CMS ürün gereksinimleri belgesi (PRD), Faz 1
alindi: 2026-11-30
guvenilirlik: yüksek; yeni tasarımın hedefini anlatır, bugünkü sistemi değil
---

# Ürün gereksinimleri (tasarımı etkileyenler)

Yeni CMS için ekibe gelen ürün gereksinimleri belgesinin **sadece tasarımı etkileyen maddeleri**, kendi cümlelerimizle. Belgenin kendisi şirket içidir ve repoya konmaz (repo herkese açık); takvim, ekip, iş hedefleri ve teknik ayrıntılar burada yok. Tam metin için ekibe sor.

Diğer kaynaklardan farkı: staging, Figma ve bilgi mimarisi **bugünü** anlatır, bu belge **olması isteneni** anlatır. Bir karar bu listeyle çelişiyorsa kararda açıkça yazılır.

## Form ve akış

- **Önce Master:** Master sekmesindeki zorunlu alanlar dolmadan diğer sekmelere geçilemez.
- **Kayıttan sonra yerinde kal:** Kaydet veya Güncelle sayfayı yenilemez. Kullanıcı aynı sekmede ve aynı kaydırma konumunda kalır.
- **Sayfadan çıkmadan ekleme:** Açılır listede olmayan bir öğe (Badge, Tag, Genre…) küçük bir pencereyle aynı sayfada eklenir.
- **Otomatik taslak:** Uzun girişlerde arka planda düzenli aralıklarla taslak kaydedilir.
- **Aynı kayıt iki kez olmaz:** Aynı isim ve aynı türde ikinci kayıt engellenir, kullanıcı uyarılır.

## Yayın

- **Publish Management, çıkarma mantığıyla:** Varsayılan olarak bütün ülkeler seçili gelir; yayınlanmayacak ülkeler çıkarılır.
- **Bitiş tarihi boş bırakılabilir:** Süresiz yayın için bitiş tarihi olmayan bir seçenek vardır.
- **Eksikse yayınlanamaz:** Zorunlu bir alan veya kritik bir görsel eksikse Publish düğmesi pasif olur; eksik alanlar kırmızıyla vurgulanır.
- **Yayından önce önizleme:** İçerik yayına çıkmadan Preview ile kontrol edilebilir.
- **Yayından kaldırma notu:** Unpublish gibi işlemlerde neden yazılabilecek bir not alanı olur.

## Liste, arama ve toplu işlem

- Arama ve filtreler büyük/küçük harfe duyarsızdır.
- 100'den fazla bölümü olan içerikte bölüm filtresi çalışır.
- Listelerde toplu işlem (Bulk Action) yapılabilir.

## Dil

- Dil seçenekleri her ekranda aynı sırada (alfabetik) durur.
- Diller bölüm seviyesinde de görünür.
- 5 dil birlikte kontrol edilebilir.

## Alanlar ve görseller

- Badge, Badges ve Exclusive Badges tek bir alanda birleşir.
- Görsellerin en-boy oranı otomatik kontrol edilir; yanlış kırpmada uyarı verilir.

## Genel

- **Geçmiş kaydı:** Kim, neyi, ne zaman değiştirdi görülebilir (audit log).
- **Yetki:** Kullanıcılar rollerine göre farklı şeyler görür ve yapar (RBAC).
- **Sidebar'da sabitleme:** Kullanıcı sık kullandığı modülleri sidebar'a sabitleyebilir.
- **Hızlı oluşturma:** Create işlemleri Dashboard'dan hızlıca başlatılabilir.

## Bizim tasarımla ilişkisi

| Madde | Durum |
|---|---|
| Publish Management çıkarma mantığı ve süresiz bitiş | Publish Management wireframe'i ve Create Show demosu buna göre: bütün ülkeler seçili, "No end date" seçeneği var |
| Önce Master | Demoda kısmen var: diğer sekmeler ilk kayıttan sonra açılıyor, ama kayıt için sadece başlık zorunlu |
| Kayıttan sonra yerinde kal | Demoda kayıt sayfayı yenilemiyor, kullanıcı aynı sekmede kalıyor; resmi bir karar olarak yazılmadı |
| Toplu işlem | Demodaki Episodes ve Trailers tablolarında var |
| Eksikse yayınlanamaz | Demoda yok: Publish düğmesi zorunlu alan kontrolü yapmıyor |
| Diğerleri | Henüz bir karara veya ekrana dönüşmedi |
