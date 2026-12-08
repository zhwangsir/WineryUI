# Vanilla 移植层

vanilla 不是第四个组件目录，而是**共享 CSS 层的直接使用方式**：

- 样式真相源：`../css/`（11 份，生态无关）+ `../../tokens/dist/wineryui.css`（变量层）。
- 交互零 JS：checkbox / switch 的原生 `input:checked` 选择器已在共享 CSS 里驱动全部状态；hover / focus 同理。
- `patterns.html` 是 11 个组件的 markup 速查——拷哪块用哪块，类名即契约。

showcase 的活例子：`../../showcase/vanilla.html`（vite 多页构建的 vanilla 入口）。
