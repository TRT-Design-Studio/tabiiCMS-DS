---
component: Input
figma_page: "↪︎ Input"
figma_node: "281:730"
version: 1.1.0
status: stable
updated: 2026-11-30
---

# Input

Single-line text field. Height is fixed per size, so slot content never changes it.

## Variants

| Axis | Values | Default |
|---|---|---|
| Size | Small (32), Medium (36), Large (40) | Medium |
| State | Default, Focused, Filled, Error, Success, Disabled, Read-only | Default |

## Properties

| Property | Type | Default |
|---|---|---|
| Value | Text | Placeholder text |
| Show Value | Boolean | true |
| Leading Icon / Leading Icon Swap | Boolean / Instance swap | false / MagnifyingGlass |
| Trailing Icon / Trailing Icon Swap | Boolean / Instance swap | false / X |
| Counter / Counter Text | Boolean / Text | false / 0/80 |
| Leading Content / Leading | Boolean / Slot | false / empty |
| Custom Content / Content | Boolean / Slot | false / empty |
| Trailing Content / Trailing | Boolean / Slot | false / empty |

## Sizes

| Size | Height | Padding H | Gap | Radius | Text | Inner button |
|---|---|---|---|---|---|---|
| Small | 32 | `Spacing/2․5` (10) | `Spacing/2` (8) | `rounded-md` (6) | `text-sm/regular` | none |
| Medium | 36 | `Spacing/3` (12) | `Spacing/2` (8) | `rounded-lg` (8) | `text-sm/regular` | Button XSmall (28) |
| Large | 40 | `Spacing/3` (12) | `Spacing/2` (8) | `rounded-lg` (8) | `text-sm/regular` | Button Small (32) |

Border: 1 px inside, outside the layout.

## Parts

Empty: the placeholder is showing (State Default). Filled: any other state.

| Part | Icon | Size | Empty | Filled |
|---|---|---|---|---|
| Leading Icon | MagnifyingGlass (swap) | 16 | `text/tertiary` | `text/secondary` |
| Trailing Icon | X (swap) | 16 | `text/tertiary` | `text/secondary` |
| Status Icon (Success only) | CheckCircle | 16 | `feedback/success/text` | `feedback/success/text` |
| Counter | — | `text-xs/regular` | `text/tertiary` | `text/tertiary` |

In Figma only the Default and Filled variants carry icon colors; the other states use the Filled colors. Trailing Icon has no color in the Default variant, so it follows Leading Icon.

## States

| State | Background | Border | Value text | Ring |
|---|---|---|---|---|
| Default | `bg/surface` | `border/default` | `text/tertiary` (placeholder) | — |
| Focused | `bg/surface` | `border/field-focus` | `text/primary` | `border/ring` 3 px outside |
| Filled | `bg/surface` | `border/default` | `text/primary` | — |
| Error | `bg/surface` | `border/danger` | `text/primary` | `border/ring-danger` 3 px outside, only while focused |
| Success | `bg/surface` | `border/success` | `text/primary` | — |
| Disabled | `bg/disabled` | `border/default` | `text/primary`, 50% opacity | — |
| Read-only | `bg/base` | `border/default` | `text/primary` | — |

**Focus border and ring:** The focused border is `border/field-focus` (neutral/400, Dark neutral/500), not `border/selected`; `border/selected` stays for selected items (Radio, Tabs, Section Nav). The ring is 3 px outside the border, no blur. In Figma it is a Drop shadow effect on the Focused variant (X 0, Y 0, Blur 0, Spread 3, color `border/ring`). In code: `box-shadow: 0 0 0 3px`. A field in the Error state shows `border/ring-danger` only while it has focus; Figma has no separate variant for it. Same pattern as shadcn/ui Input (`focus-visible:ring-3`).

## Slots

- **Leading:** prefix text, country code, file button.
- **Content:** replaces the value (chips, two-tone date, time, file name). Turn off Show Value.
- **Trailing:** clear button, unit, inner button.

## Used in

Form Field, Phone Field, Number Stepper, Pagination (Go to), Calendar (time), Filter Group (search), Card Header (search).
