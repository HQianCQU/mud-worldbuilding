# AGENTS.md

《断天录》是一部真实历史武侠题材的文字 MUD，采用网状叙事。`docs/` 存放世界设定、剧情和玩法设计，`specs/` 存放项目实现规范，`game/` 是可玩工程，用 Vite + TypeScript + Svelte 5 + inkjs。
目录说明、文档索引和代码结构表都在 [README.md](README.md)，动手前先读其中相关的部分。

## 命令

在 `game/` 下：

- `npm install`：装依赖
- `npm run dev`：本地运行，地址 http://127.0.0.1:5173
- `npm run check`：用 svelte-check 做类型检查
- `npm run build`：先做类型检查，再打包到 `dist/`

在仓库根目录：

- `dprint fmt`：格式化。`dprint check`：只检查不改。dprint 是系统里装的，不在 `package.json` 里，不要用 npm 装。

仓库没有自动化测试。改完代码至少要跑 `npm run build` 和 `dprint check`。改了界面或剧情流程，还要在浏览器里把受影响的那段实际走一遍。

## 工程约定

- **分层**：`src/data/` 放纯数据，`src/` 根目录放游戏逻辑（不碰页面），`src/ui/` 放界面。`story.ts` 不直接调用界面，需要界面出场时通过 `StoryView` 回调交出去，由 `main.ts` 接上。
- **状态**：用 Svelte 5 runes（`$state`、`$derived`），写在 `state.svelte.ts` 里。ink 变量用 `inkVar()` / `num()` 读，用 `setInkVar()` 写。不要直接改 `story.variablesState`，否则用到这个变量的组件不会刷新。
- **界面**：`ui/` 下一个文件夹对应一块界面。`.svelte` 文件管长相，同目录的 `state.svelte.ts` 管状态和操作。
- **剧情**：写在 `content/story.ink`，写剧情基本只改这个文件。ink 管不了的事，比如战斗、交易、物品、章末，用标签交给 TS 处理。标签在 `story.ts` 的 `handleTags()` 里处理，目前支持 `scene`、`combat`、`combat_end`、`await_combat`、`await_trade`、`await_chapter_question`、`chapter_end`、`item`、`money`。拼错的标签和没加处理的新标签都会被静默忽略，不会报错。ink 变量在文件顶部用 `VAR` 声明，TS 里读写时用同一个名字。
- **语言**：注释和界面文字用中文。
- **文风**：叙事与玩家可见文本少用单字动词、形容词作谓语，优先用双音节词。比如“说道、询问、查看、站立、等候、寒冷、陈旧、破损”，不要写成“说：、问：、很冷、刀很旧、城破、雪化”。固定搭配、成语和古典引文（《绝地记》原文、史料引文）不强行拆。新增内容也按这条来。
- **格式**：用 dprint，配置在根目录的 `dprint.json`。TS 用双引号、加分号，`if` 一律加花括号。import 会被自动排序，所以不要写依赖 import 先后顺序的副作用代码。`.ink` 文件、Markdown 和 `prototype/` 不交给 dprint。
- 在 `src/` 下新增、移动或改名文件时，同步更新 README 的「代码结构」表。

## 设计文档

- `docs/` 与 `specs/` 分别按两位数独立递增编号。设计稿写玩家体验与规则，工程规格写数据、接口、执行顺序和验收用例，引用对应设计。新增文档或文档状态变了，都要同步 README 的文档索引表。
- 文档之间用相对链接互相引用。改文件名时，在全仓库搜一遍旧名字，把引用一起改掉。
- 文风与命名规范见 [00-世界观总纲](docs/00-世界观总纲.md) 第 9 节。史实人物属于正史、半传说还是虚构，见 [02-势力人物表](docs/02-势力人物表.md) 的标注。核心原则是严格史骨：可以改人、可以写代价，但不改大势。
- Markdown 表格保持紧凑写法（`|---|`），不要手动补空格对齐。

## 改动纪律

- 重构或迁移时不顺带改行为。途中发现的 bug 记下来报告，另开提交去修。
- 一件事一个提交。提交信息用中文，标题一行，正文用短横线列要点。
- 只提交，不推送。推送到 `main` 会触发 GitHub Pages 部署，推送由维护者自己来。拉取用 `git pull --rebase`。
- 纯格式化的提交，要把它的完整哈希加进 `.git-blame-ignore-revs`。
