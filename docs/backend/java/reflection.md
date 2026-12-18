---
title: Java 反射
order: 2
---

# Java 反射

反射让程序在运行时读取类、方法、字段等信息，并动态调用。框架大量使用它，但业务代码应当谨慎使用。

## 反射能做什么

```java
Class<?> type = Class.forName("com.example.notes.NoteService");
Object instance = type.getDeclaredConstructor().newInstance();
Method method = type.getDeclaredMethod("publish", String.class);
Object result = method.invoke(instance, "note_1024");
```

上面这段代码在运行时完成了三件事：加载类、创建对象、调用方法。编译期并不需要知道 `NoteService` 的具体类型。

### 读取元数据

```java
for (Method method : NoteService.class.getDeclaredMethods()) {
    System.out.println(method.getName());
}
```

### 访问私有成员

```java
Field field = NoteService.class.getDeclaredField("repository");
field.setAccessible(true);
Object repository = field.get(instance);
```

`setAccessible(true)` 会绕过访问检查，但也可能触发模块系统的限制。业务代码中应优先通过公开 API 访问。

## 典型场景

| 场景 | 反射的作用 | 常见框架 |
| --- | --- | --- |
| 依赖注入 | 根据类型或注解找到构造器、字段并赋值 | Spring |
| JSON 序列化 | 读取字段和 getter/setter 的元数据 | Jackson、Gson |
| 测试替身 | 访问私有状态或验证内部调用 | Mockito、JUnit |
| 插件发现 | 按类名动态加载实现 | ServiceLoader 等 |

## 风险与边界

- 反射调用缺少编译期检查，重构后问题要等运行或测试时才会暴露。
- 反射会带来额外的性能开销；热点路径不要反复 `Class.forName` 和 `getDeclaredMethod`。
- Android、模块化项目对反射访问有额外限制，使用前要确认运行环境。
- 能用普通接口调用、工厂或依赖注入解决的场景，不要优先使用反射。

## 延伸阅读

- [Java 接口](/backend/java/interface.html)：反射经常被用来发现和实现接口。
- [Spring IoC 与依赖注入](/backend/spring/ioc.html)：反射在容器中的典型应用。
- 返回 [后端笔记](/backend/)。
