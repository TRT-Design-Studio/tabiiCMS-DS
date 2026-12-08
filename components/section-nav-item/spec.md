---
component: Section Nav Item
figma_page: "↪︎ Stepper"
figma_node: "282:1005"
version: 1.1.0
status: stable
updated: 2026-12-08
---

# Section Nav Item

One step of the stepper on long forms. Shows the section status (Step Icon), its name and how many required fields are filled (Counter, like 2/4). Current is the section in view; clicking an item jumps to that section. Show Step hides the icon when the status is shown another way; Show Slot opens the Content slot under the label for extra content, such as the language status on the Languages tab.

## Variants

| Axis | Values | Default (Figma) |
|---|---|---|
| Status | Empty, Current, Complete, Error | Empty |
| State | Default, Hover | Default |

## Properties

| Property | Type | Default |
|---|---|---|
| Label | Text | Section |
| Counter | Text | 0/4 |
| Show Step | Boolean | true |
| Show Counter | Boolean | true |
| Show Slot | Boolean | false |
| Content | Slot | Empty |

## Sizes

| Size | Width | Height | Padding H | Padding V | Gap | Radius | Text |
|---|---|---|---|---|---|---|---|
| Default | 240 (in the set) | 40 | `Spacing/3` (12) | `Spacing/2․5` (10) | `Spacing/2․5` (10) | `rounded-lg` (8) | `text-sm/medium` |

Height is 40 without the slot; with Show Slot the item grows with its content.

## States

| Status | State | Background | Border | Text | Opacity |
|---|---|---|---|---|---|
| Empty | Default | `bg/surface` | `border/default` | `text/secondary` |  |
| Empty | Hover | `bg/interactive/hover` | `border/default` | `text/secondary` |  |
| Current | Default | `bg/surface` | `border/selected` | `text/primary` |  |
| Current | Hover | `bg/interactive/hover` | `border/selected` | `text/primary` |  |
| Complete | Default | `bg/surface` | `border/default` | `text/secondary` |  |
| Complete | Hover | `bg/interactive/hover` | `border/default` | `text/secondary` |  |
| Error | Default | `bg/surface` | `border/default` | `text/secondary` |  |
| Error | Hover | `bg/interactive/hover` | `border/default` | `text/secondary` |  |

## Parts

| Part | Kind | Size | Fill | Shown |
|---|---|---|---|---|
| Step | Step Icon (same Status), in a 16 × 20 box so it lines up with the label | 16 × 20 | none | Show Step |
| Body | Vertical: Header on top, Content under it; fills the width | fill × hug | none, gap `Spacing/2` (8) | yes |
| Label | Text in the Header row, fills the width | fill × 20 | `text-sm/medium` | yes |
| Counter | Text in the Header row | hug × 16 | `text-xs/regular` `text/tertiary` | Show Counter |
| Content | Slot under the label, lined up with it; vertical, gap `Spacing/2` (8) | fill × hug | none | Show Slot |

## Used in

Not nested in other components.

### Stack

| Part | Layout | Gap |
|---|---|---|
| Sections | vertical, items fill the width | `Spacing/1` (4) |

With the slot, the item grows; keep the same 4 px gap between items.

On a form, the sections before the current one are Complete (or Error if a required field is missing), the current one is Current and the rest are Empty. Figma Examples: Primary Information, Media & Visual Assets, Rights & Licensing, SEO & Metadata; and the language list (Show Step off, Status in the slot: Published, Unpublished, Draft).
