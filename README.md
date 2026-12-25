# IsoSprout

[简体中文](README.zh-CN.md)  ·  [Cut a channel through the island ↗](https://lttlin.github.io/IsoSprout/)

Build a tiny island one column at a time, then turn it to see the far shore.

![Isometric island builder](docs/preview.png)

## Cut a channel through the island

1. Select Lower and tap a column until it reaches sea level.
2. Rotate the island to reach a hidden column.
3. Choose Sand and Paint to finish the shoreline.

## Make a reef

Choose Flat sea. Add a few coral columns and switch to Paint for the shallow areas.

The picture is a stack of 81 independently colored columns. A rotation permutes the grid, so four turns restore every column.

### Can I edit the result later?

The SVG contains individual faces you can edit in a vector editor. It does not save an editable terrain grid. Undo keeps 150 changes in this tab. Export before reloading.

## Run and test

Open \`index.html\` directly in a browser. With Node.js 22 or newer, run \`npm test\` for the core logic and \`npm run build\` for a static copy in \`dist/\`. No package installation is needed.

Inspiration · [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta). The implementation and sample data here are independent.

[Walkthrough](https://lttlin.github.io/tools/isosprout/) · [MIT](LICENSE)
