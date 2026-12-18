---
title: Agent 开发
order: 1
---

# Agent 开发

Agent 笔记关注“让模型做成事”的工程问题：如何描述工具、如何组织上下文、如何回填结果，以及什么时候应该停下来。

## 技术章节

### 工具调用

- [Agent 工具调用：最小闭环](/agent/tool-calling/overview.html)

## 记录原则

1. 先保证闭环可运行，再逐步增加工具数量。
2. 工具输入用结构化 schema 约束，工具输出要可截断、可摘要、可追踪。
3. 任何循环都必须有停止条件：最大步数、超时、预算或明确的完成信号。

## 继续阅读

- [后端 REST API 设计](/backend/springboot/api-design.html)：工具描述与接口契约有很多相通之处。
- [前端 CSS 布局：Flex 与 Grid](/frontend/css/layout.html)：前端基础决定了 Agent 产物能否稳定落地。
