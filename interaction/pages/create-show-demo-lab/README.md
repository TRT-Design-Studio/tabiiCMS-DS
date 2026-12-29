# Create Show demo · Theme Lab

**Bu klasör ne?** Asıl [Create Show demosunun](../create-show-demo/README.md) renk deneme ekranı. Komponentler ve token'lar bizimdir. Demo buraya kopyalanmaz: ekranlar `create-show-demo` klasöründen, renkler `tokens/` klasöründen okunur. Onlar değişip build alınınca lab de güncellenir.

**Nasıl açarım?** `interaction/layers/create-show-demo-lab/lab.html` dosyasını tarayıcıda aç. Yanındaki `index.html` ile aynı klasörde durmalı. Demo şifresini bir kez sorar.

Burada yapılan hiçbir şey asıl demoyu, `tokens/` klasörünü veya Figma'yı değiştirmez. Nasıl kullanılır: [lab/README.md](lab/README.md).

| Dosya | Ne işe yarar? |
|---|---|
| `page.json` | `from`: ekranların alındığı sayfa. `lab`: `lab.js`'ten önce yüklenen dosyalar, sırayla |
| `page.css` | Sadece logo: koyu modda kaybolmasın diye rengi token'a bağlanır |
| `lab/` | Lab'in kodu |
