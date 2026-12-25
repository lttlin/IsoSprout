# IsoSprout

[English](README.md)  ·  [给小岛开一道水渠 ↗](https://lttlin.github.io/IsoSprout/)

在九乘九的海面上堆出一座小岛，转过去看看背面的海岸。

![等距小岛搭建器](docs/preview.zh.png)

## 给小岛开一道水渠

1. 选择降低，连续点击同一列直到海平面。
2. 旋转岛屿，找到被挡住的列。
3. 选沙地和着色，修出海岸线。

## 做一片珊瑚礁

从海面开始堆几块珊瑚，再切到着色添上浅滩。

### 导出后能继续编辑吗？

SVG 的每个面都可以在矢量软件中编辑，不能作为地形工程重新导入。 本页能撤回最近 150 次操作。刷新前先导出。

## 本地运行

浏览器打开 \`index.html\` 即可。使用 Node.js 22 或更新版本可以运行 \`npm test\` 检查核心逻辑，或用 \`npm run build\` 生成静态目录 \`dist/\`。无需安装依赖。

灵感来自 [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta)。本项目的实现和示例均独立编写。

[图文指南](https://lttlin.github.io/zh/tools/isosprout/) · [MIT](LICENSE)
