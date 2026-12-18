---
title: CSS 布局：Flex 与 Grid
order: 1
---

# CSS 布局：Flex 与 Grid

Flex 和 Grid 不是替代关系。判断内容应该沿一条轴排列，还是同时在行、列两个方向对齐，就能快速选出更合适的模型。

## 先选布局模型

### Flex：一维排列

当元素只需要沿一条主轴分配空间时，用 Flex。它最适合工具栏、表单行、导航和“图标 + 文字”的组合。

```css
.toolbar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.toolbar__search {
  flex: 1 1 auto;
  min-width: 0;
}
```

`min-width: 0` 很关键：它允许 flex 子项收缩到内容宽度以下，避免长文本或输入框把整行撑破。

### Grid：二维对齐

当行和列都需要对齐时，用 Grid。卡片列表、图集和整页骨架都属于这一类。

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1rem;
}

.card-grid__item {
  min-width: 0;
}
```

`auto-fit` 与 `minmax()` 组合后，不需要写媒体查询也能在窄屏自动变成单列。

<img src="/images/frontend-layout.svg" alt="Flex 与 Grid 的布局对比" width="960" height="420" />

## 常见场景对照

| 场景 | 推荐模型 | 原因 |
| --- | --- | --- |
| 顶部工具栏 | Flex | 只有一条横向主轴 |
| 表单标签与输入框 | Flex 或 Grid | 标签宽度需要对齐时优先 Grid |
| 响应式卡片列表 | Grid | 行、列同时自动换行 |
| 垂直居中单个图标 | Flex | `align-items` 与 `justify-content` 足够 |
| 页面整体骨架 | Grid | 侧边栏、正文、目录是二维区域 |

> 经验：先写出最小可用布局，再为了对齐引入 Grid；不要因为 Grid 更“新”就默认使用它。

## 与响应式断点配合

移动端优先时，先写单列布局，再在内容真的放不下时增加断点，而不是按设备型号堆断点。

```css
.page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

@media (min-width: 64rem) {
  .page {
    grid-template-columns: 16rem minmax(0, 1fr);
  }
}
```

## 继续阅读

- 回到 [前端笔记总览](/frontend/)。
- 看看接口层如何组织返回数据：[后端接口设计笔记](/backend/springboot/api-design.html)。
- 阅读 [Agent 工具调用基础](/agent/tool-calling/overview.html)，了解工具描述为什么也需要清晰的结构。
- 直接跳到本页的 [常见场景对照](#常见场景对照)。
