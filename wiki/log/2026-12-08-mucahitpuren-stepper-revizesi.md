---
date: 2026-12-08
author: "@mucahitpuren"
branch: mucahitpuren/stepper-revizesi
---

# Stepper revizesi: adım ikonu açılıp kapanıyor, etiketin altında slot

## Ne yapıldı?
- **Section Nav Item (Design System, `↪︎ Stepper` sayfası) v1.1.0:**
  - `Show Step` (Boolean, varsayılan açık): soldaki adım ikonunu gizler. İkon 16 × 20'lik bir kutuda; slot açıkken de etiketle aynı hizada kalır.
  - `Show Slot` (Boolean, varsayılan kapalı) ve `Content` (Slot): etiketin altında, onunla aynı hizada serbest içerik alanı (durum, kısa not, ilerleme çubuğu). Aralık `Spacing/2` (8).
  - Etiket ve sayaç artık "Header" satırında; Header ve slot "Body" içinde. Slot kapalıyken yükseklik eskisi gibi 40; slot açılınca öğe içeriğiyle büyür.
  - Var olan instance'lar etkilenmez: yeni seçeneklerin varsayılanı eski görünümü verir.
- **Figma dokümanı:** sürüm v1.1.0 (bütün Doc Header'lar ve Meta); Changelog'a v1.1.0 kaydı; Overview → States and parts'a "Without step icon" ve "With slot" kartları; Anatomy'ye 5. parça (Content) ve Step Icon satırına `Show Step`; Specs notu; Properties tablosuna Show Step, Show Slot, Content satırları; Examples'a "Language list" (ikon kapalı, slot'ta Published / Unpublished / Draft durumları).
- **Repo:** `components/section-nav-item/spec.md` güncellendi. Code layer: `section-nav-item` komponenti (Show Step, Show Slot, slot HTML'i), Stepper playground'una Show Step ve Show Slot kontrolleri (slot'ta örnek Status). `node interaction/build.mjs` ile `layers/stepper` ve `layers/create-show-demo` yeniden üretildi; ikisi tarayıcıda denendi.

## Alınan kararlar
- Yeni seçenekler eski görünümü bozmayacak varsayılanlarla eklendi (Show Step açık, Show Slot kapalı) — Playground ve Design Document'taki mevcut kullanımlar aynı kalsın.
- Slot etiketin altında ve etiketle hizalı; ikonun altına uzanmıyor — kullanıcının çizdiği taslaktaki gibi "label altına slot".

## Açık sorular
- Design System kütüphanesi yeniden yayınlanmalı (Assets → Publish); sonra Playground ve Design Document'ta güncelleme kabul edilmeli.
- Figma'daki Interaction frame'ine yeni `interaction/layers/stepper/index.html` yapıştırılmalı (elle).

## Sıradaki adım
- Languages ekranındaki elle çizilmiş dil satırları ("Language Row") bu komponentle değiştirilebilir: Show Step kapalı, slot'ta dil durumu.
