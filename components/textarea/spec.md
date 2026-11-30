---
component: Textarea
figma_page: "↪︎ Textarea"
figma_node: "281:810"
version: 1.1.0
status: stable
updated: 2026-11-30
---

# Textarea

Multi-line text field for longer copy. One size: 80 px tall (320 px wide by default, the width follows the layout).

## Variants

| Axis | Values | Default |
|---|---|---|
| State | Default, Focused, Filled, Error, Disabled, Read-only | Default |

## Properties

| Property | Type | Default |
|---|---|---|
| Value | Text | Write text here ... |
| Counter | Boolean | false |
| Counter Text | Text | 0/500 |

## Sizes

| Height | Padding | Gap | Radius | Text |
|---|---|---|---|---|
| `Spacing/20` (80) | `Spacing/3` (12) H, `Spacing/2․5` (10) V | `Spacing/2` (8) | `rounded-lg` (8) | `text-sm/regular` |

Border: 1 px inside, outside the layout. Counter `text-xs/regular`.

## States

| State | Background | Border | Value text | Counter | Ring |
|---|---|---|---|---|---|
| Default | `bg/surface` | `border/default` | `text/tertiary` (placeholder) | `text/tertiary` | — |
| Focused | `bg/surface` | `border/field-focus` | `text/primary` | `text/tertiary` | `border/ring` 3 px outside |
| Filled | `bg/surface` | `border/default` | `text/primary` | `text/tertiary` | — |
| Error | `bg/surface` | `border/danger` | `text/primary` | `feedback/danger/text` | `border/ring-danger` 3 px outside, only while focused |
| Disabled | `bg/disabled` | `border/default` | `text/primary`, 50% opacity | `text/tertiary`, 50% opacity | — |
| Read-only | `bg/base` | `border/default` | `text/primary` | `text/tertiary` | — |

**Focus border and ring:** The focused border is `border/field-focus` (neutral/400, Dark neutral/500), not `border/selected`; `border/selected` stays for selected items (Radio, Tabs, Section Nav). The ring is 3 px outside the border, no blur. In Figma it is a Drop shadow effect on the Focused variant (X 0, Y 0, Blur 0, Spread 3, color `border/ring`). In code: `box-shadow: 0 0 0 3px`. A field in the Error state shows `border/ring-danger` only while it has focus; Figma has no separate variant for it. Same pattern as shadcn/ui Input (`focus-visible:ring-3`).

## Used in

Form Field (Control=Textarea).
