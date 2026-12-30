# IsoSprout

[简体中文](README.zh-CN.md)  ·  [Cut a channel through the island ↗](https://lttlin.github.io/IsoSprout/)

Build a tiny island one column at a time, then turn it to see the far shore.

![Isometric island builder](docs/preview.png)

<details>
<summary>View the worked example</summary>

![Top view of an island with nine cells selected for a two-layer coral terrace](docs/practice.png)

</details>

## Save an island and keep building

1. Choose **Save project** to download `iso-sprout.json`. Save before refreshing or closing the tab.
2. Next time, open `index.html`, choose **Open project** and pick the JSON file. All 81 columns return with their heights, materials and orientation.
3. Choose **Export SVG** for a standalone picture with individually editable vector faces. Keep the JSON file to resume sculpting in IsoSprout.

Files are read and written locally in the browser. A failed import preserves the island and both history stacks. If you edit while a file is loading, IsoSprout keeps your latest changes and asks you to open the file again.

## Build a coral terrace

1. Start with **Sample island**. Choose **Select area** below the island, then **Top view**. The numbers show the current heights, including tiles hidden behind taller columns.
2. Tap the top-left tile and the tile in column 3, row 3. The rectangle includes both corners. Move the pointer or use the arrow keys after the first pick to preview the range. A third pick starts a new rectangle.
3. Choose **Coral** and **Level** with a target height of **2**. Check the preview for 9 selected tiles and 9 changes. **Apply** raises the block total from 103 to 117. One **Undo** restores all nine tiles and **Redo** rebuilds the terrace.

| Tool | What changes inside the rectangle |
| --- | --- |
| Build | Add one layer of the selected material. Tiles already at height 7 keep their height and material. |
| Lower | Remove one layer. Keep the surface until a tile reaches 0, then turn it to Sea. Tiles already at 0 keep their material. |
| Level | Set every tile to the target height (0–7). At 1–7, replace every surface with the selected material, even at the same height. At 0, replace all surfaces with Sea. |
| Paint | Replace the material at every height, including 0. Keep all heights. |

**Rotate** moves both corners with the terrain and is a separate edit. **Cancel** or Esc discards the pending selection. Opening a valid project, loading a sample, clearing the island or stepping through history also exits selection mode. Only committed terrain is saved to JSON or exported as SVG. An unchanged selection cannot be applied and leaves Redo intact.

## Sample a tile

Choose **Sample** below the island, then tap a tile or use the arrow keys and Enter or Space. The tool copies the tile’s material and height once. Esc or a second tap on **Sample** cancels it. Sampling preserves your selection, terrain and undo/redo history.

Try the center of **Sample island** for Snow at height 5. **Paint** reuses the material. **Select area** → **Level** uses both values. You can also sample in **Top view** with a rectangle already selected. The preview updates from the original tile and waits for **Apply**. At height 0, Paint can reuse the sampled surface, while Level always creates Sea. Height 7 is the maximum.

## Cut a channel through the island

1. Select **Lower** and tap a column until it reaches sea level. Holding Shift while clicking also lowers a column.
2. **Rotate** the island to reach a hidden column. Four turns restore the original layout.
3. Choose **Sand** and **Paint** to finish the shoreline.

To make a reef, choose **Flat sea**, then **Coral** and **Build**. Switch to **Paint** for the shallow areas. **Sample island** restores the starting landscape.

## Keyboard and history

- Tab enters the grid at the last selected tile. Use the arrow keys to move and Home or End to jump to either end of the row. Tab again to reach the tools.
- Enter or Space applies the current tool. Hold Shift with either key to lower the column.
- In **Select area**, Enter or Space picks a corner. Move with the arrow keys and pick the second corner. Tab to the tools to apply or cancel.
- Undo with Ctrl/⌘ + Z. Redo with Ctrl/⌘ + Shift + Z or Ctrl + Y.

The tab remembers up to 150 changes. Rotating, clearing, loading the sample and opening a different project each count as one step. A new edit after Undo clears Redo. The project file contains only the terrain, so history and tool selections stay in the current tab.

## Project format

Version 1 is UTF-8 JSON up to 64 KiB (65,536 bytes). It has four fields.

| Field | Required value |
| --- | --- |
| `format` | `"IsoSprout"` |
| `version` | `1` |
| `size` | `9` |
| `cells` | 81 `[height, material]` pairs in row-major order |

Heights are integers from 0 to 7. Materials are integers from 0 to 5 in this order — Grass, Sand, Rock, Sea, Coral, Snow. A sea-level tile can be painted. IsoSprout checks the whole file before applying it.

## Language

**Auto** follows your browser’s language preferences and falls back to English. The menu also offers English, 简体中文, 繁體中文, 日本語, 한국어 and Español. Only an explicit language choice is stored, under `IsoSprout.language`. Auto removes that choice. When browser storage is unavailable the menu still works for the current page.

## Run and test

Double-click `index.html` to run offline. No installation, server or dependencies are required. With Node.js 22 or newer, run `npm test` for the logic and language tests and `npm run build` to copy the static app to `dist/`.

Inspiration · [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/isosprout/) · [MIT](LICENSE)
