---
tarih: 2026-11-27
kullanici: mucahitpuren
konu: Staging Publish Management incelemesi
---

# Staging Publish Management incelemesi

- Güncel main çekildi. 24 Kasım'daki son commit (karar 001/002 finalleri) sadece eski dalda; #25 daha önce birleştiği için main'e girmedi.
- Bir dizinin Publish Management sekmesi staging'de incelendi. Mücahit'in izniyle bir ülkeye (Europe'tan, tarihi olmayan) 30.11–31.12.2026 tarihleri girilip kaydedildi.
- Bulgular `cms/moduller/show.md` → Publish Management "Ayrıntılı inceleme" bölümünde. Yeni sorular 21–24.
- Öne çıkanlar: Published grubu ile kıtalar ayrı (ülke yer değiştiriyor), End Date boşken Continue geçiyor ama kayıt "Validation Error" veriyor, kayıtta "Final Check" + Coming Soon, kayıttan sonra Show Dashboard'a atıyor.

## Ek: Publish Management wireframe'leri ve Create Show demo

- Publish Management için birkaç wireframe turu yapıldı. Son hal: On/Off anahtarı yok; ülkenin yayında olup olmadığı sadece tarihinden anlaşılıyor; bütün ülkeler seçili gelir, tarih girme ve silme üstteki karttan. Figma: Playground → "Publish Management - v4 · Clear UX (test)".
- Yeni dal `mucahitpuren/create-show-demo`: Create Show ve bütün sekmelerin çalışan HTML prototipi (`interaction/pages/create-show-demo/`, çıktı `interaction/layers/create-show-demo/index.html`). Veri tabanı yok; Upload ve Add bilerek çalışmıyor.
- Build'e küçük ek: `pages/<sayfa>/page.css` varsa sayfaya eklenir.
- Not: 24 Kasım'daki karar 001/002 finalleri commit'i (`4dd33f1`) hâlâ sadece `mucahitpuren/cms-ux-kaynak-analizi` dalında; main'de yok.
