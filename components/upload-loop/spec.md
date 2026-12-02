---
component: Upload Loop
figma_page: "↪︎ File Upload - bakılacak"
figma_node: "2367:2958"
version: 1.0.0
status: draft
updated: 2026-12-02
---

# Upload Loop

Looping animation for Upload while a file uploads: files travel from a gray folder to the tabii folder.

## Variants

None.

## Properties

None.

## Sizes

| Part | Size | X | Y |
|---|---|---|---|
| Container | 120 × 38.2 | — | — |
| Folder back | 29.1 × 23.6 | 0 and 90.9 | 14.5 |
| Folder front | 29.1 × 17.3 | 0 and 90.9 | 20.9 |
| Sheet | 14.5 × 18.2 | 7.3 | 18.2 |
| Logo | 9.1 × 9.1 | 100.9 | 25 |

The whole drawing scales together, the path of the files too. In Upload it is half of the field, at most 200 px.

## States

| Part | Top | Bottom | Highlight |
|---|---|---|---|
| Source back | `illustration/folder/back-from` | `illustration/folder/back-to` | — |
| Source front | `illustration/folder/front-from` | `illustration/folder/front-to` | `illustration/folder/highlight` |
| Server back | `illustration/folder-brand/back-from` | `illustration/folder-brand/back-to` | — |
| Server front | `illustration/folder-brand/front-from` | `illustration/folder-brand/front-to` | `illustration/folder-brand/highlight` |
| Logo | `text/on-color` | `text/on-color` | — |

## Motion

| Property | Value | Note |
|---|---|---|
| Duration | 2000 ms | One loop |
| Stagger | 400 ms | Image, Video, Audio, Document, Code |

## Keyframes

One sheet, read from the Figma timeline every 0.1 s. X and Y in px at 120 px width, rotation clockwise. Active is the opacity of the green icon. After 1.6 s the sheet is hidden until the loop starts again.

| Time | X | Y | Rotation | Scale | Opacity | Active |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0.8 | 0 | 0 |
| 0.1 | 0.525 | -2.786 | -5.029 | 0.817 | 1 | 0 |
| 0.2 | 2.366 | -5.696 | -10.352 | 0.836 | 1 | 0 |
| 0.3 | 5.816 | -8.536 | -15 | 0.856 | 1 | 0 |
| 0.4 | 11.002 | -11.128 | -17.814 | 0.876 | 1 | 0 |
| 0.5 | 17.866 | -13.318 | -17.779 | 0.893 | 1 | 0 |
| 0.6 | 26.173 | -14.978 | -14.416 | 0.908 | 1 | 0.001 |
| 0.7 | 35.535 | -16.012 | -8.086 | 0.917 | 1 | 0.163 |
| 0.8 | 45.455 | -16.364 | 0 | 0.92 | 1 | 0.5 |
| 0.9 | 55.374 | -16.012 | 8.086 | 0.917 | 1 | 0.837 |
| 1 | 64.736 | -14.978 | 14.416 | 0.908 | 1 | 0.999 |
| 1.1 | 73.044 | -13.318 | 17.779 | 0.893 | 1 | 1 |
| 1.2 | 79.907 | -11.128 | 17.814 | 0.876 | 1 | 1 |
| 1.3 | 85.093 | -8.536 | 15 | 0.856 | 1 | 1 |
| 1.4 | 88.543 | -5.696 | 10.352 | 0.836 | 1 | 1 |
| 1.5 | 90.384 | -2.786 | 5.029 | 0.817 | 1 | 1 |
| 1.6 | 90.909 | 0 | 0 | 0.8 | 0 | 1 |

## Used in

| Component | Where |
|---|---|
| Upload | Uploading |
