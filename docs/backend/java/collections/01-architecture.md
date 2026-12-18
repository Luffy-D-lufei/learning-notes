---
title: Java 集合 01 · 体系结构总图
order: 1
---

# Java 集合 01 · 体系结构总图

> 一句话：Java 集合就两条线——**Collection 装单个元素**，**Map 装一对「key → value」**。

---

## 🗺 一张图：Java 集合体系结构

<img src="/images/java-collections-overview.svg" alt="Java 集合体系结构：Collection 与 Map 的接口和实现类" width="960" height="260" />

<details>
<summary>Mermaid 源码</summary>

```mermaid
graph TD
    CO["Collection 接口 · 单列集合"] --> LI["List 接口：有序 · 有索引 · 可重复"]
    CO --> SE["Set 接口：无序 · 无索引 · 不可重复"]

    LI --> AL["ArrayList"]
    LI --> LL["LinkedList"]

    SE --> TS["TreeSet"]
    SE --> HS["HashSet"]
    SE --> LHS["LinkedHashSet"]

    MA["Map 接口 · 双列集合（key → value）"] --> TM["TreeMap"]
    MA --> HM["HashMap"]
    MA --> LHM["LinkedHashMap"]
```

</details>

看图先分左右：左边是 `Collection`（单列集合），右边是 `Map`（双列集合），两条线各管各的。箭头表示「继承 / 实现」：接口在上，实现类在下。

这张图是简化版，只画这节课会用到的接口和实现类，先照这个记；更完整的继承关系以后再说。

<details>
<summary>以后才会学的细节（先不用管）</summary>

- `Collection` 上面还有 `Iterable`；
- `TreeSet`、`TreeMap` 不是直接挂在 `Set`、`Map` 下面的，中间还有 `SortedSet`、`SortedMap` 等接口，图里为了好记省略了它们。

</details>

---

## 📌 复习卡（30 秒）

| 项 | 内容 |
| --- | --- |
| 一句话 | 集合分两条线：Collection 存单个元素（单列），Map 存键值对（双列） |
| 3 个关键词 | Collection 两种类型 / List 有序有索引 / Set 不可重复 |
| 一行摘要 | Collection（List、Set）+ Map，接口在上、实现类在下 |
| 掌握度 | 🟡 在学 |
| 首次学习 | 2026-11-09 |

---

## 1. 两类集合的区别

|   | 单列集合 | 双列集合 |
| --- | --- | --- |
| 顶层接口 | `Collection` | `Map` |
| 一个格子装什么 | 一个元素 | 一对 key 和 value |
| 下面分什么 | `List` 接口、`Set` 接口 | 先记三个常用实现类 |
| 实现类 | ArrayList、LinkedList / TreeSet、HashSet、LinkedHashSet | TreeMap、HashMap、LinkedHashMap |

**Collection 和 Map 都是接口**，两条线各走各的，相互之间没有继承关系。

---

## 2. List 和 Set 的特点对照

|   | List 接口 | Set 接口 |
| --- | --- | --- |
| 存储是否有序 | ✅ 有序 | ❌ 无序 |
| 是否有索引 | ✅ 有索引 | ❌ 没有索引 |
| 能否存储重复数据 | ✅ 可以重复 | ❌ 不可以重复 |
| 具体实现类 | ArrayList、LinkedList | TreeSet、HashSet、LinkedHashSet |

> 先记：Set 的共同点是「不能重复、没有索引」。这里说的“Set 无序”一般指 `HashSet`；`LinkedHashSet` 会按放入顺序记着，`TreeSet` 会排好序。

---

## 3. Map 接口

`Map` 是双列集合，存的是「键 → 值」的对应关系。先记三个常用实现类，别的以后再补：

- **TreeMap**
- **HashMap**
- **LinkedHashMap**

---

## 4. 记忆抓手

- `List` = **快递柜**：每个格子有编号，同一个东西可以放两次。
- `Set` = **只收不同东西的袋子**：重复的直接被拦下，而且没有编号，不能说「取第 0 个」。
- `Map` = **字典**：查的是字，得到的是释义。

---

## 🎯 如何选用集合（课堂小结）

先看能不能重复，再看要不要顺序，最后看要不要排序：

1. **能重复、没有特殊要求** → 用 **ArrayList**（数组，用得最多）。
2. **能重复、增删很多、查得少** → 用 **LinkedList**（链表）。
3. **不能重复、顺序无所谓** → 用 **HashSet**（哈希表，用得最多）。
4. **不能重复、要按放入顺序** → 用 **LinkedHashSet**（哈希表 + 双链表，比 HashSet 稍慢）。
5. **不能重复、要排序** → 用 **TreeSet**（红黑树）。

把上面 5 条画成决策树，从上往下走一遍就能选出来：

<img src="/images/java-collections-decision-tree.svg" alt="Java 集合选用决策树" width="960" height="720" />

<details>
<summary>Mermaid 源码</summary>

```mermaid
flowchart TD
      S[开始: 选哪个集合?] --> A{元素可重复吗?}
      A -- 可重复 --> B{增删明显多于查询?}
      B -- 是 --> C[LinkedList 基于链表]
      B -- 否 --> D[ArrayList 基于数组 · 用得最多]
      A -- 要去重 --> E{要保证存取顺序?}
      E -- 要 --> F[LinkedHashSet 哈希表+双链表]
      E -- 不要 --> G{要按大小排序?}
      G -- 要 --> H[TreeSet 基于红黑树]
      G -- 不要 --> I[HashSet 基于哈希表 · 用得最多]
```

</details>

> 口诀：**能重复**就看增删（ArrayList / LinkedList）；**不能重复**就看顺序（HashSet / LinkedHashSet / TreeSet）。拿不准就先用 **ArrayList** 或 **HashSet**，它们最常用。

---

## 5. 自测清单

- ☐ 不看书，画出总图：Collection 下面是 List / Set；Map 下面是三个常用实现类，位置别写错
- ☐ 说出 List 的三个特点：有序、有索引、能重复
- ☐ 说出 Set 的共同特点：不能重复、没有索引；再说说 HashSet、LinkedHashSet、TreeSet 分别是什么顺序
- ☐ 说出 Collection 下面有哪两个接口
- ☐ 说出 Map 的三个常用实现类，并说清 Map 是双列集合、存的是 key → value

---

## 🔁 复习记录

| 日期 | 复习方式 | 结果 |
| --- | --- | --- |
| 2026-11-09 | 首次学习：听课 + 整理成图 | 能说出两大分支，特点还需巩固 |
|   |   |   |
