---
title: Java 接口
order: 1
---

# Java 接口

接口定义“能做什么”，而不规定“怎么做”。它是 Java 里描述行为契约的主要方式，也是后面理解 Spring 依赖注入的基础。

## 接口是一份行为契约

实现类必须提供接口声明的行为，调用方只依赖接口，而不关心具体实现。

```java
public interface NoteRepository {
    Note findById(String id);

    void save(Note note);
}
```

### 默认方法

接口可以用 `default` 提供默认实现，适合在不破坏已有实现类的前提下扩展契约。

```java
public interface NoteRepository {
    Note findById(String id);

    default boolean exists(String id) {
        return findById(id) != null;
    }
}
```

### 函数式接口

只有一个抽象方法的接口可以用 Lambda 简化实现，`@FunctionalInterface` 用来让编译器帮忙检查。

```java
@FunctionalInterface
public interface NoteFilter {
    boolean accept(Note note);
}

NoteFilter published = note -> note.isPublished();
```

## 接口与抽象类怎么选

| 对比项 | 接口 | 抽象类 |
| --- | --- | --- |
| 描述重点 | 行为契约 | 共同状态与部分实现 |
| 多继承 | 一个类可以实现多个接口 | 一个类只能继承一个抽象类 |
| 构造器与字段 | 不能定义实例字段 | 可以定义实例字段和构造器 |
| 典型场景 | 解耦调用方与实现、策略扩展 | 复用模板代码 |

## 设计时的边界

- 接口保持小而专注，方法太多时先考虑职责是否混在了一起。
- 不要为了“以后可能扩展”提前抽象；出现第二个实现或测试替身时再抽接口。
- 接口命名描述能力（如 `NoteRepository`、`NoteFilter`），不要带实现细节。
- 对外暴露接口，对内保留实现类，便于替换和测试。

## 延伸阅读

- [Java 反射](/backend/java/reflection.html)：运行时如何读取接口与实现类的信息。
- [Spring IoC 与依赖注入](/backend/spring/ioc.html)：接口如何成为可替换的协作契约。
- 返回 [后端笔记](/backend/)。
