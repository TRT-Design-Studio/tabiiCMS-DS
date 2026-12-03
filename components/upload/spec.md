---
component: Upload
figma_page: "↪︎ File Upload"
figma_node: "284:976"
version: 2.0.0
status: stable
updated: 2026-12-02
---

# Upload

One upload field for images, always 16:9. Files come from AssetHQ, from the Upload button or by drag and drop.

## Variants

| Axis | Values | Default |
|---|---|---|
| State | Default, Hover, Drag Over, Error, Disabled, Uploading, Uploaded, Uploaded Hover, Uploaded Drag Over | Default |

## Properties

| Property | Type | Default |
|---|---|---|
| Title | Text | Drop files here or |
| Error Message | Text | This file format is not supported |
| Progress | Text | 50% |
| Actions | Boolean | true |
| Show AssetHQ | Boolean | true |
| Show Source | Boolean | false |
| Show Fit / Fill | Boolean | false |
| Overlay Actions | Slot | View, Crop, Delete |

Exposed: Ratio and Source (Status, Small, no dot, with the FrameCorners and Folders icon), Media (Image: Ratio), Fit / Fill (Tabs), Progress Bar, the two buttons.

## Sizes

| Part | Size | Padding | Gap | Radius | Text |
|---|---|---|---|---|---|
| Container | 240 × 135 (16:9, locked), max 512 wide | 0 · `Spacing/2` (8) | `Spacing/2` (8) | `rounded-xl` (12) | `text-sm/medium` |
| Illustration | 128 × 48 | — | — | — | — |
| Actions | 28 | — | `Spacing/2` (8) | — | — |
| Badges | 20 | `Spacing/2` (8) | — | — | — |
| Upload Loop | 50% of the container, max 200 | — | — | — | — |
| Status | 20 | — | `Spacing/1` (4) | — | `text-sm/regular` `text-sm/medium` |
| Fit / Fill | 75% of Tabs | `Spacing/2` (8) | — | — | — |

The border is 1 px inside the container. Dashed borders use 4 px dashes and 4 px gaps. Buttons are Secondary XSmall; Cancel is an Icon Button, Ghost XSmall. The Progress Bar sits on the bottom edge while uploading.

## States

| State | Background | Border | Line | Title | Ratio |
|---|---|---|---|---|---|
| Default | `bg/surface` | `border/strong` | Dashed | `text/primary` | Shown |
| Hover | `bg/base` | `border/control` | Dashed | `text/primary` | Shown |
| Drag Over | `feedback/success/bg` | `border/success` | Dashed | `text/primary` | Hidden |
| Error | `bg/surface` | `border/danger` | Dashed | `feedback/danger/text` | Hidden |
| Disabled | `bg/disabled` | `border/default` | Dashed | `text/disabled` | 50% |
| Uploading | `bg/surface` | `border/default` | Solid | `text/secondary` | Hidden |
| Uploaded | `bg/surface` | `border/default` | Solid | `text/primary` | Shown |
| Uploaded Hover | `bg/surface` | `border/default` | Solid | `text/primary` | Shown |
| Uploaded Drag Over | `bg/surface` | `border/success` | Dashed | `text/on-color` | Shown |

Overlay on Uploaded Hover and Uploaded Drag Over: `bg/overlay`. The percent while uploading is `text/primary`.

## Behavior

- In code the field fills the width of its place, at most 512 px, and keeps 16:9. 240 px is only the size in Figma.
- While a file is dragged over the field, its type is checked. A wrong type shows Error before the drop; leaving the field brings the previous state back.
- A wrong file over an uploaded image shows the error on the overlay (code only, no Figma variant). The image stays.
- The Ratio badge always shows the ratio the field needs (16:9, 3:1, 4:3…), never the ratio of the image. An image with another ratio turns the badge to Warning and shows Fit / Fill. The text stays the same; a tooltip names the ratio of the image.
- The field itself stays 16:9. The needed area sits inside it: Fit shows the whole image in that area, Fill covers it.

## Motion

Code only; Figma variants show the end states.

| Property | Value | Note |
|---|---|---|
| Duration | 240 ms | Background, border, texts and layers |
| Easing | ease-out | |

With "reduce motion" turned on in the system, there is no animation.

## Used in

Create Show: Media & Visual Assets.
