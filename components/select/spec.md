---
component: Select
figma_page: "↪︎ Select"
figma_node: "281:777"
version: 1.1.0
status: stable
updated: 2026-11-30
---

# Select

Field that opens a list of options and shows the chosen one. Height is fixed per size; the chevron on the right is always shown.

## Variants

| Axis | Values | Default |
|---|---|---|
| Size | Small (32), Medium (36), Large (40) | Medium |
| State | Default, Focused, Filled, Error, Disabled, Read-only | Default |

## Properties

| Property | Type | Default |
|---|---|---|
| Value | Text | Select an option |
| Leading Icon / Leading Icon Swap | Boolean / Instance swap | false / SquaresFour |
| Leading Content / Leading | Boolean / Slot | false / empty |

## Sizes

| Size | Height | Padding H | Gap | Radius | Text |
|---|---|---|---|---|---|
| Small | 32 | `Spacing/2․5` (10) | `Spacing/2` (8) | `rounded-md` (6) | `text-sm/regular` |
| Medium | 36 | `Spacing/3` (12) | `Spacing/2` (8) | `rounded-lg` (8) | `text-sm/regular` |
| Large | 40 | `Spacing/3` (12) | `Spacing/2` (8) | `rounded-lg` (8) | `text-sm/regular` |

Border: 1 px inside, outside the layout.

## Parts

| Part | Icon | Size | Empty | Filled |
|---|---|---|---|---|
| Leading Icon | SquaresFour (swap) | 16 | `text/tertiary` | `text/secondary` |
| Chevron | CaretDown | 16 | see States | see States |

In Figma only the Filled variant carries a Leading Icon color; when empty it follows Input (`text/tertiary`).

## States

| State | Background | Border | Value text | Chevron | Ring |
|---|---|---|---|---|---|
| Default | `bg/surface` | `border/default` | `text/tertiary` (placeholder) | `text/tertiary` | — |
| Focused | `bg/surface` | `border/field-focus` | `text/primary` | `text/secondary` | `border/ring` 3 px outside |
| Filled | `bg/surface` | `border/default` | `text/primary` | `text/secondary` | — |
| Error | `bg/surface` | `border/danger` | `text/primary` | `text/secondary` | `border/ring-danger` 3 px outside, only while focused |
| Disabled | `bg/disabled` | `border/default` | `text/primary`, 50% opacity | `text/secondary`, 50% opacity | — |
| Read-only | `bg/base` | `border/default` | `text/primary` | `text/tertiary` | — |

**Focus border and ring:** The focused border is `border/field-focus` (neutral/400, Dark neutral/500), not `border/selected`; `border/selected` stays for selected items (Radio, Tabs, Section Nav). The ring is 3 px outside the border, no blur. In Figma it is a Drop shadow effect on the Focused variant (X 0, Y 0, Blur 0, Spread 3, color `border/ring`). In code: `box-shadow: 0 0 0 3px`. A field in the Error state shows `border/ring-danger` only while it has focus; Figma has no separate variant for it. Same pattern as shadcn/ui Input (`focus-visible:ring-3`).

## Slots

- **Leading:** custom content before the value, such as a flag. No screen uses it yet.

## Used in

Form Field (Control=Select), Pagination (Size=Mobile, page number).
