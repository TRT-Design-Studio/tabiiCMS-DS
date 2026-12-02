---
component: Upload Illustration
figma_page: "↪︎ File Upload - bakılacak"
figma_node: "2367:1672"
version: 1.0.0
status: draft
updated: 2026-12-02
---

# Upload Illustration

Illustration in the middle of Upload: a card with an icon and two file sheets behind it. Follows the Upload state; it is not exposed.

## Variants

| Axis | Values | Default |
|---|---|---|
| State | Default, Hover, Drag Over, Error, Disabled | Default |

## Properties

None.

## Sizes

| Part | Size | Radius | Icon |
|---|---|---|---|
| Container | 128 × 48 | — | — |
| Card | 40 | `rounded-lg` (8) | 20 |
| Sheet | 32 × 40 | — | — |

## Positions

Centre of each part inside the 128 × 48 container, in px. Rotation in degrees, clockwise is positive. Size is the side of the card.

| State | Image sheet X | Image sheet Y | Image sheet rotation | Video sheet X | Video sheet Y | Video sheet rotation | Card X | Card Y | Card size |
|---|---|---|---|---|---|---|---|---|---|
| Default | 42 | 26 | -10 | 86 | 26 | 10 | 64 | 22 | 40 |
| Hover | 42 | 26 | -10 | 86 | 26 | 10 | 64 | 20 | 40 |
| Drag Over | 28 | 29 | -16 | 100 | 29 | 16 | 64 | 21 | 42 |
| Error | 55 | 23 | -16 | 73 | 23 | 16 | 64 | 21 | 42 |
| Disabled | 42 | 26 | -10 | 86 | 26 | 10 | 64 | 22 | 40 |

## States

| State | Card fill | Card border | Shadow | Icon | Icon color | Sheets | Sheet opacity |
|---|---|---|---|---|---|---|---|
| Default | `bg/surface` | `border/default` | `Shadow/shadow-sm` | CloudArrowUp | `text/tertiary` | Default | 100% |
| Hover | `bg/surface` | `border/default` | `Shadow/shadow-sm` | CloudArrowUp | `text/primary` | Default | 100% |
| Drag Over | `bg/surface` | `border/default` | `Shadow/shadow-sm` | CloudArrowUp | `feedback/success/text` | Active | 100% |
| Error | `bg/surface` | `border/danger` | `Shadow/shadow-sm` | Prohibit | `feedback/danger/text` | Active | 100% |
| Disabled | `bg/surface` | `border/default` | — | CloudArrowUp | `text/disabled` | Default | 50% |

## Motion

Code only. The sheets slide and turn between the positions above; the icons cross-fade.

| Property | Value | Note |
|---|---|---|
| Duration | 420 ms | Position, rotation and size |
| Easing | cubic-bezier(0.32, 0.72, 0, 1) | Same curve as the Sidebar |

## Used in

| Component | Where |
|---|---|
| Upload | Every state without an image, and Uploaded Drag Over |
