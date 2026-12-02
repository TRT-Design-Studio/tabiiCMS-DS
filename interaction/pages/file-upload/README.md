# file-upload playground

**Bu klasör ne?** Figma'daki "↪︎ File Upload - bakılacak" sayfasının code layer'ı. Çıktı: [layers/file-upload/index.html](../../layers/file-upload/index.html).

- `page.json`: kullanılan komponentler.
- `page.js`: sekmeler: Upload, Upload Illustration, Upload Loop, File Sheet, Upload Badge.

**Nasıl denerim?** `index.html` dosyasını tarayıcıda aç. State "Live" iken masaüstünden bir dosya sürükle:

- Görsel (PNG, JPG, WebP, GIF, SVG, AVIF): alan yeşil olur, bırakınca 3–4 saniye yükleniyormuş gibi yapar ve görseli gösterir. Dosya hiçbir yere gönderilmez.
- Başka bir dosya: daha bırakmadan hata gösterir, dosyalar ikonun arkasına saklanır.
- AssetHQ düğmesi örnek bir görsel yükler.

**Ne zaman dokunurum?** Komponente yeni bir property ya da varyant eklendiğinde.
