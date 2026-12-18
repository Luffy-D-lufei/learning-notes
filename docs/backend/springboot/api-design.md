---
title: REST API 设计：从资源到错误响应
order: 1
---

# REST API 设计：从资源到错误响应

接口设计的目标不是“把 CRUD 暴露出去”，而是让调用方在不读实现的情况下，也能预测请求的结果。

## 先定义资源边界

### 用名词表达资源

URL 描述“是什么”，HTTP 方法描述“做什么”。把动作塞进路径，通常意味着资源边界还没有想清楚。

```http
GET    /api/notes?status=published&page=1
POST   /api/notes
GET    /api/notes/{id}
PATCH  /api/notes/{id}
DELETE /api/notes/{id}
```

例外是确实难以归为资源的动作，例如 `POST /api/notes/{id}/publish`。这类接口应当少而明确，并在文档里写清幂等性。

### 把动作交给 HTTP 方法

| 方法 | 语义 | 幂等 | 常见成功状态 |
| --- | --- | --- | --- |
| `GET` | 读取资源 | 是 | `200 OK` |
| `POST` | 创建资源或触发动作 | 否 | `201 Created` |
| `PUT` | 整体替换资源 | 是 | `200 OK` 或 `204 No Content` |
| `PATCH` | 局部更新资源 | 通常否 | `200 OK` |
| `DELETE` | 删除资源 | 是 | `204 No Content` |

## 统一响应与错误

### 成功响应

成功时直接返回资源本身，并用响应头补充元信息。列表接口把分页信息放在 `meta` 中，避免调用方猜测。

```json
{
  "items": [
    { "id": "note_1024", "title": "CSS 布局：Flex 与 Grid" }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 37 }
}
```

### 错误响应

失败时返回稳定的错误结构，调用方才能按 `code` 分支处理，而不是解析自然语言。

```json
{
  "error": {
    "code": "NOTE_NOT_FOUND",
    "message": "笔记不存在",
    "requestId": "req_01J8Z3K2"
  }
}
```

- `400` 用于参数格式不合法；`422` 用于语义校验失败。
- `401` 表示未认证；`403` 表示已认证但没有权限。
- `409` 用于版本冲突、唯一键冲突等状态冲突。
- `5xx` 不要直接暴露堆栈，把细节写进服务端日志，并带上 `requestId`。

## 请求链路检查清单

<img src="/images/backend-request-flow.svg" alt="HTTP 请求在后端的分层流转" width="960" height="400" />

1. **Controller**：只做路由、参数绑定和输入校验，不写业务规则。
2. **Service**：承载业务规则和事务边界，决定哪些检查必须在同一事务内完成。
3. **Repository**：封装查询与持久化，不向上层泄露 ORM 细节。
4. **可观测性**：入口生成 `requestId`，日志同时记录结果状态与耗时。

```ts
async function updateNote(id: string, input: UpdateNoteInput) {
  const note = await notes.findById(id)
  if (!note) throw new NotFoundError('NOTE_NOT_FOUND', '笔记不存在')

  const next = notes.applyPatch(note, input)
  await notes.save(next, { expectedVersion: input.version })
  return next
}
```

> 幂等提示：`POST` 创建接口可以接受 `Idempotency-Key` 请求头，在服务端缓存首次结果；重试时返回同一个资源，而不是创建两份。

## 继续阅读

- 回到 [后端笔记总览](/backend/)。
- 前端如何消费这些数据：[CSS 布局：Flex 与 Grid](/frontend/css/layout.html)。
- 工具调用里的参数校验：[Agent 工具调用基础](/agent/tool-calling/overview.html)。
- 直接查看本页的 [请求链路检查清单](#请求链路检查清单)。
