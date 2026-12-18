---
title: Agent 工具调用：最小闭环
order: 1
---

# Agent 工具调用：最小闭环

Agent 和普通聊天模型的关键差别，是它能在“思考”和“行动”之间循环。最小闭环只有三件事：模型决定调用工具、运行时执行并回填结果、模型据此继续决策或停止。

## 工具调用的三步

### 1. 描述工具

工具描述要回答三个问题：**什么时候用**、**参数是什么**、**返回什么**。名称和描述写给模型看，schema 写给运行时校验。

```json
{
  "name": "search_notes",
  "description": "在本地笔记中按关键词搜索。需要最新或私有信息时使用；不要用它回答常识问题。",
  "input_schema": {
    "type": "object",
    "properties": {
      "query": { "type": "string", "description": "搜索关键词" },
      "limit": { "type": "integer", "minimum": 1, "maximum": 10, "default": 5 }
    },
    "required": ["query"]
  }
}
```

### 2. 执行并回填

运行时收到工具调用后，先校验参数和权限，再执行工具。无论成功还是失败，都要把结果作为一条“观察”消息回填到上下文。

```ts
type ToolResult =
  | { ok: true; content: string }
  | { ok: false; error: { code: string; message: string } }

async function runTool(call: ToolCall): Promise<ToolResult> {
  const parsed = searchNotesSchema.safeParse(call.input)
  if (!parsed.success) {
    return { ok: false, error: { code: 'INVALID_INPUT', message: 'query 必填且不超过 200 字' } }
  }

  try {
    const notes = await searchNotes(parsed.data)
    return { ok: true, content: notes.map((note) => `- ${note.title}: ${note.path}`).join('\n') }
  } catch (error) {
    return { ok: false, error: { code: 'TOOL_FAILED', message: '搜索服务暂时不可用' } }
  }
}
```

### 3. 决定继续还是停止

模型看到观察结果后，可以选择再调用一次工具，也可以直接回答。运行时需要设置硬性停止条件，避免错误结果导致无限重试。

<img src="/images/agent-tool-loop.svg" alt="Agent 工具调用的最小闭环" width="960" height="400" />

## 常见失败模式

| 现象 | 可能原因 | 处理方式 |
| --- | --- | --- |
| 模型反复调用同一个工具 | 观察结果没有说明“已经完成” | 在结果里显式写明状态，并设置最大步数 |
| 参数格式总是错误 | schema 过于宽松或描述含糊 | 缩小参数范围，给出示例，运行时严格校验 |
| 上下文越来越长 | 工具输出整段塞回上下文 | 只回填摘要、分页游标和必要来源 |
| 出错后模型编造结果 | 错误信息太笼统或未回填 | 回填结构化错误码，并提示可以采取的下一步 |

## 最小运行循环

```ts
const MAX_STEPS = 6

for (let step = 0; step < MAX_STEPS; step += 1) {
  const decision = await model.decide(messages, tools)

  if (!decision.toolCalls?.length) {
    return decision.content
  }

  messages.push(decision.message)
  for (const call of decision.toolCalls) {
    const result = await runTool(call)
    messages.push({ role: 'tool', toolCallId: call.id, content: JSON.stringify(result) })
  }
}

throw new Error('超过最大步数，停止执行并交由人工处理')
```

> 工程建议：把每一步的模型输入、工具调用和观察结果记录下来。排查 Agent 问题时，完整的轨迹比单条最终回答更有价值。

## 继续阅读

- 回到 [Agent 开发总览](/agent/)。
- 工具契约的通用原则：[REST API 设计：从资源到错误响应](/backend/springboot/api-design.html)。
- 前端基础：[CSS 布局：Flex 与 Grid](/frontend/css/layout.html)。
- 直接查看本页的 [常见失败模式](#常见失败模式)。
