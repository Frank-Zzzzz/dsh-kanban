# 看板插件（Kanban for DSH）

一个给 DeepSeek Harness（DSH）用的本地看板：把待办放进看板，按状态、优先级或项目分组，拖拽卡片和列调整顺序与归属。数据存在浏览器本地存储里，刷新后保留。

## 功能

- 多个看板，顶部标签栏切换；可新建 / 重命名 / 删除。
- 每个看板的列可增删改，拖拽列头调整顺序。
- 按状态 / 优先级 / 项目分组；卡片可拖拽排序、跨列改归属。
- 卡片详情面板：状态、优先级、项目、相关人、提交时间、描述与备注，改动实时保存，支持撤销。
- 按标题、描述、项目、相关人、提交时间搜索并高亮；列头显示「过滤数 / 总数」。
- 键盘操作（Tab / Enter / Space / Ctrl+方向键）。
- 浅色 / 深色主题跟随 DSH。

完整交互说明见 [docs/DETAIL.md](docs/DETAIL.md)；交互状态速览见 [docs/preview.html](docs/preview.html)（直接用浏览器打开）。

## 兼容性

面向 DSH 桌面版 0.2.x。插件通过 `dsh-client-ui-layout`、`dsh-client-ui-sidebar`、`dsh-client-locale` 提供的界面插槽工作。未在其它 DSH 版本上实测；遇到问题请按下面的方式反馈版本信息。

右侧栏入口依赖 **Better Sidebar** 插件：装了它，右侧栏的「+ → 新建标签」里才会出现「看板」。左侧栏入口不依赖它，两处共享同一份数据。

## 安装

在 DSH 里打开 **插件 → 添加插件**，填入完整包名后安装：

```
@frank-zzzzz/dsh-kanban
```

也可以填 GitHub 仓库地址直接安装（把下面地址换成实际仓库）：

```
git+https://github.com/Frank-Zzzzz/dsh-kanban.git
```

装好后启用插件，重新打开界面，在左侧栏底部点击「看板」图标即可打开；右侧栏入口见上一节。

## 数据说明

- 数据保存在浏览器的 `localStorage`（键名 `dsh-kanban-state-v1`），不上传、不联网。
- 清除站点数据 / 浏览器存储会丢失看板内容；请自行备份重要数据。
- 不同 Bot / 不同浏览器配置文件的存储相互独立。

## 反馈

请在 issue 里附上：DSH 版本、操作系统、Better Sidebar 是否安装、复现步骤。

## 许可

MIT
