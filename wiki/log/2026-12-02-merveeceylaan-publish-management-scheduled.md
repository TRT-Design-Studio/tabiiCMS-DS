---
date: 2026-12-02
author: "@merveeceylaan"
branch: merveeceylaan/publish-management-scheduled
---

# Publish Management: Published yerine Scheduled / Unscheduled

## Ne yapıldı?
- Create Show demosunda Publish Management ülke durumları değişti: `interaction/pages/create-show-demo/page.js`.
  - Filtre sekmeleri: All · Scheduled · Unscheduled (önce All · Published · Unpublished · No dates).
  - Tarihi olan her ülke Scheduled; tarih geçmişte ya da ilerde olsa da.
  - Tarihi olmayan ülke Unscheduled. "Remove dates" düğmesi "Clear dates" oldu; temizlenen ülke Unscheduled olur.
  - Boş tarih hücresi "No dates", alt özet "Scheduled in … · unscheduled in …".
- `interaction/layers/create-show-demo/index.html` yeniden üretildi.

## Alınan kararlar
- Ülke düzeyinde Published / Unpublished dili kaldırıldı — sitenin birçok yerinde "publish" geçtiği için karışıyordu. Show'un kendi CMS durumu (sağ paneldeki Publish / Unpublish) aynı kaldı.

## Açık sorular
- `cms/kararlar/002-show-episodes-trailers-publish-management.md` eski Published mantığını anlatıyor olabilir; güncellenmesi gerekebilir.

## Sıradaki adım
- Figma'daki Create Show demo code layer'ına yeni `index.html` yapıştırılacak.
