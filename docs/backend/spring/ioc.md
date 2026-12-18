---
title: Spring IoC 与依赖注入
order: 1
---

# Spring IoC 与依赖注入

IoC（控制反转）把对象的创建和依赖装配交给容器；依赖注入（DI）是实现 IoC 的主要手段。理解这一点，才能看懂 Spring 应用里对象从哪里来。

## 控制反转在解决什么

没有容器时，一个类往往自己创建协作者：

```java
public class NoteService {
    private final NoteRepository repository = new JdbcNoteRepository();
}
```

容器接管之后，类只声明自己需要什么，由外部传入：

```java
public class NoteService {
    private final NoteRepository repository;

    public NoteService(NoteRepository repository) {
        this.repository = repository;
    }
}
```

这样 `NoteService` 不再依赖具体的 JDBC 实现，测试时也可以换成内存实现。

### 构造器注入

```java
@Service
public class NoteService {
    private final NoteRepository repository;

    public NoteService(NoteRepository repository) {
        this.repository = repository;
    }

    public Note get(String id) {
        return repository.findById(id)
            .orElseThrow(() -> new NoteNotFoundException(id));
    }
}
```

Spring 4.3 之后，单构造器不需要再写 `@Autowired`。构造器注入可以让依赖保持 `final`，也更容易在测试里直接 `new` 出来。

## Bean 的作用域

| 作用域 | 生命周期 | 使用建议 |
| --- | --- | --- |
| `singleton` | 每个容器一个实例 | 默认值；无状态服务优先 |
| `prototype` | 每次获取都创建新实例 | 有状态的短生命周期对象 |
| `request` | 每个 HTTP 请求一个实例 | Web 请求内的上下文 |
| `session` | 每个用户会话一个实例 | 会话级状态，谨慎使用 |

## 常见理解偏差

- 容器管理的是 Bean 的生命周期，不是自动帮你写出好的边界；接口和职责仍然要自己设计。
- 单例 Bean 里不要保存请求级可变状态，否则并发请求会互相污染。
- 循环依赖往往说明职责划分有问题，优先重构，而不是用字段注入绕过。

## 延伸阅读

- [Spring AOP](/backend/spring/aop.html)：容器如何为 Bean 织入横切逻辑。
- [Spring Boot 自动配置](/backend/springboot/auto-configuration.html)：这些 Bean 是谁、按什么条件注册的。
- [Java 接口](/backend/java/interface.html)：依赖注入背后的契约思想。
- 返回 [后端笔记](/backend/)。
