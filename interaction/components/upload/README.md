# upload

**Bu klasör ne?** `upload` komponentinin code layer kodu. Değerler [components/upload/spec.md](../../../components/upload/spec.md) dosyasından gelir.

- `style.mjs`: spec tablolarından CSS üretir. Bütün katmanlar (boş alan, yükleniyor, görsel) aynı anda DOM'da durur, `data-state` değişince birbirine yumuşak geçer.
- `component.js`: HTML'i çizer ve Live davranışını yürütür: sürükle bırak, dosya türü kontrolü, yüklemeyi taklit etme, silme.
- `meta.json`: içinde kullandığı diğer komponentler.

**Ne zaman dokunurum?** Spec'te tablo yapısı değişirse ya da davranış değişirse. Sadece değer değiştiyse `node interaction/build.mjs` yeter.
