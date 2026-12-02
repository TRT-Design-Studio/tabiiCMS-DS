---
date: 2026-12-02
author: "@merveeceylaan"
branch: merveeceylaan/publish-management-dot-kaldir
---

# Publish Management: ülke satırındaki sarı nokta kaldırıldı

## Ne yapıldı?
- Create Show demosunda (Publish Management) tarih seçildikten sonra ülke adının yanına çıkan sarı "Unsaved change" noktası kaldırıldı: `interaction/pages/create-show-demo/page.js`.
- `interaction/layers/create-show-demo/index.html` yeniden üretildi.

## Alınan kararlar
- Ülke satırında kaydedilmemiş değişiklik noktası gösterilmez — gereksiz görsel gürültü. Tablonun altındaki "… unsaved changes · press Save" yazısı kalır.

## Açık sorular
- Alttaki özet yazısının yanındaki küçük sarı nokta da kaldırılsın mı?

## Sıradaki adım
- Figma'daki Create Show demo code layer'ına yeni `index.html` yapıştırılacak.
