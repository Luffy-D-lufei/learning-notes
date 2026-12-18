---
home: true
title: 首页
heroText: 基础笔记
tagline: 前端 · 后端 · Agent 开发
actions:
  - text: 开始阅读
    link: /frontend/
    type: primary
  - text: Agent 开发
    link: /agent/
    type: secondary
---

## 这里记什么

一份持续生长的开发笔记，按三个方向组织；每个方向下再按技术章节分组，例如后端下的 Java、Spring、Spring Boot。左侧选择章节与小节，右侧目录定位当前页面，顶部可以搜索或切换深浅色。

| 方向 | 关注的问题 | 入口 |
| --- | --- | --- |
| 前端 | 布局、浏览器行为与工程化 | [前端笔记](/frontend/) |
| 后端 | 接口边界、请求链路与数据一致性 | [后端笔记](/backend/) |
| Agent 开发 | 工具调用、上下文与执行闭环 | [Agent 开发](/agent/) |

## 怎么使用

- **只改 Markdown**：新增或修改 `docs/` 下的 `.md` 文件，然后重新启动本地预览或构建。
- **按章节分组**：在分区下新建子目录（如 `docs/backend/java`）就会形成一个技术章节，目录里的每篇文章就是该章节的一个小节；侧边栏会自动变成可折叠的章节菜单。
- **侧边栏自动更新**：启动前脚本会扫描 `docs/`，新文章会自动出现在所属章节的侧边栏里。
- **图片**：放在 `docs/public/images/`，在 Markdown 里用 `/images/文件名` 引用。
