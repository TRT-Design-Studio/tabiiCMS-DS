---
component: Upload/Badge
figma_page: "↪︎ File Upload - bakılacak"
figma_node: "1389:127"
version: 1.0.1
status: draft
updated: 2026-12-02
---

# Upload/Badge

Upload alanı üzerindeki kaynak, oran ve durum rozetleri.

> Auto-generated from Figma on 2026-11-11. Not yet documented with `dokuman: <sayfa>`; values are read from the default variant of each row.

## Variants

| Axis | Values | Default (Figma) |
|---|---|---|
| Tone | Neutral, Success, Warning, Danger, Info | Neutral |

## Properties

| Property | Type | Default |
|---|---|---|
| Label | Text | 16:9 |
| Icon | Instance swap | Check |
| Show icon | Boolean | true |

## Sizes

| Size | Height | Padding H | Padding V | Gap | Radius | Text |
|---|---|---|---|---|---|---|
| Default | 26 | `Spacing/1․5` (6) | `Spacing/1` (4) | `Spacing/1` (4) | `rounded-md` (6) | `text-xs/medium` |

## States

| Tone | Background | Border | Text | Opacity |
|---|---|---|---|---|
| Neutral | `bg/surface` | `border/default` | `text/primary` |  |
| Success | `feedback/success/bg` | `border/success` | `feedback/success/text` |  |
| Warning | `feedback/warning/bg` | `border/warning` | `feedback/warning/text` |  |
| Danger | `feedback/danger/bg` | `border/danger` | `feedback/danger/text` |  |
| Info | `feedback/info/bg` | `feedback/info/border` 10% | `feedback/info/text` |  |

## Parts

From the default variant. Hidden parts are turned on by a property.

| Part | Kind | Size | Fill | Shown |
|---|---|---|---|---|
| Icon | Check | 12 × 12 | none | yes |
| Label | Text | 24 × 16 | `text-xs/medium` `text/primary` | yes |

## Used in

| Component | Where |
|---|---|
| Upload | Ratio (FrameCorners, top right) and Source (Folders, Info, top left) |
