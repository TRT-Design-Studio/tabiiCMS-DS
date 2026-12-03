---
tarih: 2026-12-02
kullanici: mucahitpuren
konu: Upload komponenti ve illustration token'ları
---

# Upload komponenti ve illustration token'ları

- Figma'daki Upload seti, FinalChoice referanslarından yerinde yeniden kuruldu. Tek boy var (240×135, 16:9 kilitli) ve 9 durumu var: Default, Hover, Drag Over, Error, Disabled, Uploading, Uploaded, Uploaded Hover, Uploaded Drag Over.
- Oran rozeti (FrameCorners ikonlu) Uploading dışında her durumda sağ üstte. Uploading'de yerine iptal için X geliyor, Progress Bar alt kenara yapışıyor, yazı "Uploading 50%".
- Drag Over ve File Sheet'in Active hâli yeşil. Disabled, Input ile aynı zemin ve kenarlığı kullanıyor. AssetHQ rozeti Info.
- Media alanı Image komponenti (Ratio property'si). Fit / Fill, Segmented Tabs'in %75 ölçeklisi. Overlay Actions bir slot.
- Yeni alt parçalar: Upload Illustration, Upload Loop. Playground ve Progress Bar sayfasındaki Upload örnekleri yeni sete geçirildi.
- Upload Loop'un kuralı: genişlik, alanın yarısı, en fazla 200 px. Figma'da instance ölçeklenince klasörler küçülüyor ama dosyaların hareket yolu küçülmüyor; bu yüzden ana komponent 120 px. Kuralı kod uygulayacak.
- Figma `Themes` koleksiyonuna `illustration` grubu eklendi (10 token): gri ve tabii klasörünün arka ve ön yüzlerinde degradenin iki ucu (`from`, `to`) ve üst kenardaki parlaklık (`highlight`). Değerler hex; Light eski renkler, Dark değerlerini biz seçtik.
- `highlight` token'larının kapsamına dolgu da eklendi. Sadece efekt kapsamı olunca token üreticisi duruyor (`border/ring` ile aynı yöntem).
- `tokens/` güncellendi. Önce repodaki ham verinin Figma ile aynı olduğu özet (hash) karşılaştırmasıyla doğrulandı, sonra 10 yeni token eklendi ve dosyalar üreticiyle üretildi.
- Figma Colors sayfası v1.7.0: Illustration tablosu, Changelog, Overview sürümü ve tarihi. Semantic renk sayısı 80.

- File Upload'ın code layer'ı üretildi: `interaction/pages/file-upload`, çıktı `interaction/layers/file-upload/index.html`. Yeni komponentler: upload, upload-illustration, upload-loop, file-sheet, upload-badge, image, progress-bar. Upload spec'i v2.0.0; Upload Illustration ve Upload Loop spec'leri yeni. Bütün sayfalar yeni token'larla yeniden üretildi.
- Alan kodda responsive: bulunduğu yerin genişliğini doldurur, en fazla 512 px, oran 16:9. 240 px sadece Figma boyu.
- Davranış: dosya türü daha sürüklerken kontrol ediliyor (PNG, JPG, WebP, GIF, SVG, AVIF). Yanlış türde bırakmadan Error, dosyalar ikonun arkasına kayıyor. Yükleme taklit, 3–4 saniye. Oran rozeti Drag Over, Error ve Uploading'de yok (Mücahit Figma'da kapattı). Yüklü görselin üstünde yanlış dosya için Figma varyantı yok; kodda hata karartmanın üstünde gösteriliyor.

- Create Show demosu: Master, Languages ve Country Based'deki görsel alanları yeni Upload komponenti. Yan yana en çok iki alan, üçüncüsü alta düşer. Görseller demonun verisinde durur: sekme değişince süren yükleme kesilmez, Cancel son kayda döner, salt okunur içerikte alanlar kilitlidir. Media kartındaki sayaç ve durum gerçek.

- Figma'da `↪︎ File Upload` sayfası dokümante edildi (Overview, Changelog, Interaction, Examples, Component Sets, Anatomy & Specs, Properties) ve adındaki "bakılacak" kaldırıldı. Setler Component Sets frame'ine taşındı; FinalChoice ve serbest örnek soldaki "Parked · Reference" bölümünde.
- Rozet komponentinin ana kopyası silinen denemelerin içindeydi. Aynı kimlikle geri takıldı ve adı "Upload Badge" oldu (adlarda eğik çizgi yok).
- Interaction frame'ine Tooltip sayfasının code layer'ı kopyalandı; kodu Mücahit yapıştıracak.
- `upload-media-placeholder` spec'i silindi: komponentin ana kopyası Figma'da artık yok, Upload onun yerine Image kullanıyor.
- Oran rozetinin mantığı düzeltildi: rozet her zaman alanın **istediği** oranı yazar, görselin oranını değil. Görsel başka orandaysa yazı aynı kalır, rozet sarıya döner ve Fit / Fill çıkar; üzerine gelince görselin oranı yazar. Demoda Main 16:9, Cover 3:1, Mobil Cover 4:3 (son ikisi çeşitlilik için örnek).
- 2026-12-03: Upload Badge kaldırıldı. DS'te yeri yoktu, referanstan gelmişti. Oran ve kaynak artık **Status** (Small, noktasız, ikonlu): oran Neutral, uymayan görselde Warning, AssetHQ Info. Tag Static de denendi; Tag anlam rengi almadığı için seçilmedi. Figma seti, doküman, spec, kod ve demo güncellendi.

**Kalanlar:** `interaction/layers/file-upload/index.html` Interaction'daki code layer'a yapıştırılacak. Diğer sayfaların code layer'ları da yeni token'lar için yeniden yapıştırılabilir (görünüm değişmedi, acelesi yok).
