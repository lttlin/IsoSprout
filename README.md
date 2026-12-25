# IsoSprout

[简体中文](README.zh-CN.md)  ·  [Cut a channel through the island ↗](https://lttlin.github.io/IsoSprout/)

Build a tiny island one column at a time, then turn it to see the far shore.

![Isometric island builder](docs/preview.png)

## Save an island and keep building

1. Choose **Save project** to download `iso-sprout.json`. Save before refreshing or closing the tab.
2. Next time, open `index.html`, choose **Open project** and pick the JSON file. All 81 columns return with their heights, materials and orientation.
3. Choose **Export SVG** for a standalone picture with individually editable vector faces. Keep the JSON file to resume sculpting in IsoSprout.

Files are read and written locally in the browser. A failed import preserves the island and both history stacks. If you edit while a file is loading, IsoSprout keeps your latest changes and asks you to open the file again.

## Cut a channel through the island

1. Select **Lower** and tap a column until it reaches sea level. Holding Shift while clicking also lowers a column.
2. **Rotate** the island to reach a hidden column. Four turns restore the original layout.
3. Choose **Sand** and **Paint** to finish the shoreline.

To make a reef, choose **Flat sea**, then **Coral** and **Build**. Switch to **Paint** for the shallow areas. **Sample island** restores the starting landscape.

## Keyboard and history

- Tab enters the grid at the last selected tile. Use the arrow keys to move and Home or End to jump to either end of the row. Tab again to reach the tools.
- Enter or Space applies the current tool. Hold Shift with either key to lower the column.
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
