---
component: Rich Text Editor
figma_page: "↪︎ Rich Text Editor - bakılacak"
figma_node: "742:11550"
version: 1.1.0
status: draft
updated: 2026-11-30
---

# Rich Text Editor

Long Description editor. Border follows Textarea states. Toolbar is exposed; Content is a slot for the formatted text. Status bar shows block type and word/character count: warning color near the limit, Error border and red count over the limit (text is not cut, saving is blocked). Read-only hides the toolbar.

> Auto-generated from Figma on 2026-11-11. Not yet documented with `dokuman: <sayfa>`; values are read from the default variant of each row.

## Variants

| Axis | Values | Default (Figma) |
|---|---|---|
| State | Empty, Focused, Limit Warning, Limit Exceeded, Read-only | Empty |

## Properties

| Property | Type | Default |
|---|---|---|
| Content | Slot | empty |

## Sizes

| Size | Height | Padding H | Padding V | Gap | Radius | Text |
|---|---|---|---|---|---|---|
| Default | 200 | 0 | 0 | 0 | `rounded-lg` (8) | `text-sm/regular` |

## States

| State | Background | Border | Text | Opacity | Ring |
|---|---|---|---|---|---|
| Empty | `bg/surface` | `border/default` | `text/primary` |  | — |
| Focused | `bg/surface` | `border/field-focus` | `text/primary` |  | `border/ring` 3 px outside |
| Limit Warning | `bg/surface` | `border/default` | `text/primary` |  | — |
| Limit Exceeded | `bg/surface` | `border/danger` | `text/primary` |  | `border/ring-danger` 3 px outside, only while focused |
| Read-only | `bg/base` | `border/default` | `text/primary` |  | — |

**Focus border and ring:** The focused border is `border/field-focus` (neutral/400, Dark neutral/500), not `border/selected`; `border/selected` stays for selected items (Radio, Tabs, Section Nav). The ring is 3 px outside the border, no blur. In Figma it is a Drop shadow effect on the Focused variant (X 0, Y 0, Blur 0, Spread 3, color `border/ring`). In code: `box-shadow: 0 0 0 3px`. A field in the Error state shows `border/ring-danger` only while it has focus; Figma has no separate variant for it. Same pattern as shadcn/ui Input (`focus-visible:ring-3`).

## Parts

From the default variant. Hidden parts are turned on by a property.

| Part | Kind | Size | Fill | Shown |
|---|---|---|---|---|
| Toolbar | Rich Text Editor/Toolbar | 640 × 41 | none | yes |
| Content | Slot | 640 × 126 | none | yes |
| Status Bar | Frame | 640 × 33 | `bg/subtle` | yes |

## Used in

Not nested in other components.
