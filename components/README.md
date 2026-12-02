# Komponentler

**Bu klasör ne?** Her dokümante edilen komponentin bir klasörü var. İçinde komponentin **kimlik kartı** olan `spec.md` dosyası durur.

```
components/
└── input/
    └── spec.md   ← varyantlar, property'ler, boyutlar, state renkleri, slot'lar, kullanıldığı yerler
```

**Neden önemli?** Figma'daki komponentin repodaki özeti. Kod, test ya da ileride Storybook ve video gibi işler bu dosyadan başlar. Storybook ve video şimdilik rafta (2026-11-10). Çalışan örnekler Figma Make ile komponent sayfasına gömülecek.

## spec.md formatı

1. Bilgi bloğu: `component`, `figma_page`, `figma_node` (set id'si), `version`, `status`, `updated`.
2. Bölümler: **Variants**, **Properties**, **Sizes**, **States**, **Slots** (varsa), **Used in**.
3. Değerler Figma'daki komponentten okunur, dokümandaki tablolarla aynıdır.
4. Komponent Figma'da değişince bu dosya da güncellenir.

Dokümante edilen komponentler: [input](input/spec.md) · [button](button/spec.md) · [icon-button](icon-button/spec.md) · [split-button](split-button/spec.md) · [status](status/spec.md) · [badge-count](badge-count/spec.md) · [badge-dot](badge-dot/spec.md) · [badge-label](badge-label/spec.md) · [tag](tag/spec.md) · [menu](menu/spec.md) · [menu-item](menu-item/spec.md) · [menu-group-label](menu-group-label/spec.md) · [menu-separator](menu-separator/spec.md) · [sidebar](sidebar/spec.md) · [nav-item](nav-item/spec.md) · [nav-sub-group](nav-sub-group/spec.md) · [select](select/spec.md) · [textarea](textarea/spec.md) · [form-field](form-field/spec.md) · [number-stepper](number-stepper/spec.md) · [phone-field](phone-field/spec.md) · [tooltip](tooltip/spec.md) · [label](label/spec.md) · [field-message](field-message/spec.md) · [calendar](calendar/spec.md) · [calendar-header](calendar-header/spec.md) · [calendar-day](calendar-day/spec.md) · [tag-input](tag-input/spec.md) · [checkbox](checkbox/spec.md) · [radio](radio/spec.md) · [filter-group](filter-group/spec.md) · [divider](divider/spec.md) · [breadcrumb](breadcrumb/spec.md) · [breadcrumb-item](breadcrumb-item/spec.md) · [pagination](pagination/spec.md) · [pagination-item](pagination-item/spec.md) · [section-nav-item](section-nav-item/spec.md) · [step-icon](step-icon/spec.md) · [page-header](page-header/spec.md) · [avatar](avatar/spec.md) · [image](image/spec.md) · [logo](logo/spec.md) · [card](card/spec.md) · [card-header](card-header/spec.md) · [stat-card](stat-card/spec.md) · [icon-stat](icon-stat/spec.md) · [user-card](user-card/spec.md) · [tabs](tabs/spec.md) · [tab-segment](tab-segment/spec.md) · [tab-underline](tab-underline/spec.md) · [table-header-cell](table-header-cell/spec.md) · [table-cell](table-cell/spec.md) · [list-item](list-item/spec.md) · [progress-bar](progress-bar/spec.md) · [trend](trend/spec.md) · [upload](upload/spec.md) · [upload-illustration](upload-illustration/spec.md) · [upload-loop](upload-loop/spec.md) · [upload-badge](upload-badge/spec.md) · [file-sheet](file-sheet/spec.md)
