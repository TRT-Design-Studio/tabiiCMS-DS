# Theme Lab

**Bu klasör ne?** Renkleri, köşeleri, çizgileri ve gölgeleri asıl demonun üstünde canlı denediğimiz ekran. Solda ayarlar, ortada çalışan demo. Demoda sayfalar arasında normal şekilde gezilir; seçilenler her sayfada kalır.

**Sekmeler**

- **Theme:** hazır temalar, Random, Base color, dört yüzey token'ının tonu, ana renk, çizgi (Border: ton ve kalınlık), köşe (Radius: bütün `rounded-*` token'ları birlikte büyür veya küçülür; `rounded-full` hep yuvarlak kalır). Ana renk seçilince hover ve pressed, `action/danger`'daki gibi birer ton koyulaşır.
- **Components:** parçalar tek tek (card header, tablo satırı, rozet, menü…). Renk, köşe (Radius), çizgi kalınlığı (Border width) ve gölge değişir. Gölge seçiliyken Position ile X, Y konumu verilir; çok katmanlı gölgede alttaki katman aynı oranda izler. Mavi nokta değiştirilmiş parçayı gösterir. **Page background** sadece sayfanın zeminini değiştirir; aynı token'ı kullanan kartlar ve inputlar yerinde kalır.
- **Tokens:** Figma'daki bütün renk token'ları, kendi adlarıyla. En altta köşeler tek tek (px) ve gölgelerin X, Y konumu.

Components'ta dokunulmayan ayar temayı izler. Soluk yazan ad, rengi o an besleyen token'dır (`bg/surface`) ve renk penceresinde seçili gelir. Hex yazıyorsa renk doğrudan bir token'dan gelmiyordur; "Default" o rengin şu an ekranda okunamadığını söyler.

**Ortak özellikler**

- **Select:** açıkken sayfada bir parçaya tıklanır, ayarları solda açılır. Esc kapatır. Butona tıklanınca sadece o butonun tipi (Primary, Secondary, Ghost…), rengi, köşesi ve gölgesi değişir; aynı adlı butonlar (tablodaki "Actions" gibi) birlikte değişir.
- Bir rengin veya parçanın üstüne gelince sayfada kullanıldığı yerler çerçevelenir.
- **Kilit:** Theme'de bölüm başlığında, Tokens'ta her satırda, Components'ta parçanın başlığında. Kilitli olan değiştirilemez; Random, hazır tema ve Reset theme / components ona dokunmaz. Token ve parça kilidi iki modu birden dondurur; bölüm kilidi seçimi tutar (ör. Surfaces kilitliyken Base color değişirse ton numarası aynı kalır, renk yeni tabandan gelir). Parçanın köşesi ve çizgi kalınlığı da kilitlenir (örnekleri farklı değerdeyse, ör. buton boyları, kilitlenmez). Parçanın gölgesi kilitlenmez; o an ekranda olmayan rengi de dondurulamaz, temayı izler.
- **Compare:** basılı tutunca başlangıç teması görünür. **Reset:** temayı, parçaları veya her şeyi ilk haline döndürür; Undo ile geri gelir. Reset everything kilitleri de açar.
- Renkler açık ve koyu mod için ayrı; gölge, köşe, çizgi kalınlığı ve buton tipi ortaktır. Hazır tema ve Random parçalara dokunmaz. Son hali tarayıcıda hatırlanır.

**Sistemde olmayan paletler:** Base color ve Primary color listelerinde "Not in system" altında Tailwind paletleri (zinc, slate, violet…) durur. **Custom** satırına bir hex yazınca o renkten 11 tonluk palet üretilir; verilen renk en yakın tona aynen oturur. Seçilince altında "Not a primitive in Figma" yazar, Tokens sekmesinde aynı işaret çıkar, Export hangi paletlerin eksik olduğunu listeler. Random bunları da kullanır, bazen rastgele bir renkten yeni palet üretir.

**Renk seçmek** (renk kutucuğuna tıkla)

- **Palette:** ham paletimiz (`gray/50`, `blue/600`…). Seçilen renk adıyla yazılır, bağ korunur.
- **Tokens:** sadece parçalarda. `bg/subtle` seçilen parça, o token'ı izler; token değişince parça da değişir.
- **Elle:** hex yaz, renk seçiciyi kullan veya Opacity'yi değiştir. `#17171780` = %50 saydam. Opaklığı değişen rengin paletle bağı kopar, hex olur.
- Satırdaki kutuya da ad veya hex yazılabilir.

**Export:** sadece değişen token'lar. İki biçim var, ikisi de kopyalanır veya indirilir.

- **CSS:** değişkenler, yanında Figma'daki adı ve eski → yeni değeri. Components'ta yapılanlar da buradadır.
- **Figma JSON:** Figma'nın değişken içe aktarma biçimi, her mod ayrı dosya. Sırayla alınır: önce `primitives.json` (yeni paletler, köşe, çizgi kalınlığı) Primitives koleksiyonuna, sonra `themes.light.json` ve `themes.dark.json` Themes koleksiyonunun modlarına (moda sağ tık → Import mode). Figma gölgeleri değişken olarak almaz: `shadows.json` sadece değerleri gösterir, gölge stilleri elle değiştirilir. Components'ta yapılanlar JSON'da yoktur.

Figma'da değişiklik bitince `figma senkron` yazılır.

| Dosya | Ne işe yarar? |
|---|---|
| `lab.html`, `lab.css`, `lab.js` | Lab'in arayüzü. `lab.css` değişince `derle.mjs` çalıştırılır, sonra build alınır |
| `tabii.js` | Renk sistemi: token'lar, Theme sekmesindeki kontroller, hazır temalar, Export |
| `ortak.js` | Ortak hesaplar: tek renkten palet üretme, gölgeyi kaydırma |
| `parcalar.js` | Components sekmesindeki parçalar: ad, sayfadaki yeri, hangi ayarları var |
| `projeler.js` | Önizlenen projeler. İki proje olunca üst çubukta seçici çıkar |
| `kopru.js` | Demonun sayfasına giren, lab'den gelenleri uygulayan, tıklanan parçayı bildiren kod |
| `tema.css` | Lab'in kendi arayüzünü bizim token'lara bağlar |
| `derle.mjs` | `lab.css`'i derler, Tailwind paletlerini çeker (internet ister) |
| `lab.derlenmis.css`, `paletler.js` | `derle.mjs` üretir, elle düzenlenmez |
