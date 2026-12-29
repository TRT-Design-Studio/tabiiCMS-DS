---
date: 2026-12-29
author: "@mucahitpuren"
branch: mucahitpuren/create-show-turleri
---

# Create Show demosu: Live Event, Movie ve Series

## Ne yapıldı?

- Test CMS'indeki var olan Series, Movie ve Live Event kayıtları sadece okunarak incelendi; hiçbir kayıt değiştirilmedi. Sonuç: `cms/moduller/show.md` ve `cms/kaynaklar/staging-notlari.md`.
- Create Show demosunda Create New artık bir menü açıyor: Live Event, Movie, Series.
- Movie ve Live Event ekranları eklendi. Ekranlar ortak, farklar `interaction/pages/create-show-demo/page.js` içindeki `TYPES`'ta.
- Listeden açılan Show kendi türüyle açılıyor.

## Alınan kararlar

- Test ortamındaki Game ve Short türleri alınmadı — canlıda yoklar.
- Movie'de Episodes sekmesinin adı Videos; sezon yok.

## Açık sorular

- Live Event'te dil ve ülke düzenleme pencerelerinin alanları açılıp bakılmadı (Edit'e basmamak için). Demoda Series ile aynı.

## Sıradaki adım

- Movie ve Live Event ekranlarını gezip revizeleri toplamak.
