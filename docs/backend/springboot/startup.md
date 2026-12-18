---
title: Spring Boot 启动流程
order: 3
---

# Spring Boot 启动流程

Spring Boot 的启动可以分成两段：先创建并准备 `ApplicationContext`，再刷新容器、执行 Runner。理解这条链路，排查启动慢、Bean 初始化失败和配置不生效会更有方向。

## 从 main 到容器

```java
@SpringBootApplication
public class NotesApplication {
    public static void main(String[] args) {
        SpringApplication.run(NotesApplication.class, args);
    }
}
```

`SpringApplication.run` 大致经历以下步骤：

1. 推断 Web 应用类型，准备 `Environment`（命令行参数、配置文件、环境变量）。
2. 创建 `ApplicationContext`。
3. 加载并执行 `ApplicationContextInitializer`。
4. 注册并执行 `ApplicationListener` 中的启动阶段事件。
5. 刷新容器：加载配置类、扫描组件、执行自动配置、实例化单例 Bean。
6. 执行 `CommandLineRunner` / `ApplicationRunner`。
7. 发布 `ApplicationReadyEvent`，对外宣告应用就绪。

### 启动事件

| 事件 | 时机 | 常见用途 |
| --- | --- | --- |
| `ApplicationStartingEvent` | 启动最开始 | 注册全局监听器、日志初始化 |
| `ApplicationEnvironmentPreparedEvent` | Environment 准备好后 | 读取配置、动态设置属性 |
| `ApplicationPreparedEvent` | 容器准备好，尚未刷新 | 添加初始 Bean 定义 |
| `ApplicationReadyEvent` | 容器刷新并执行 Runner 后 | 打印启动信息、预热缓存 |

## 启动慢怎么排查

- 打开 `debug` 日志或接入启动耗时分析，定位是 Bean 创建、数据库连接还是扫描耗时。
- 检查自动配置里的远程调用：连接池、消息队列、注册中心初始化都可能拖慢启动。
- 关注 `@PostConstruct`、`InitializingBean` 和 Runner 中的同步逻辑。
- 区分“容器启动慢”和“Bean 第一次使用时慢”，不要只看启动日志。

## 启动失败怎么定位

先看异常栈最内层的 `Caused by`，再确认失败的 Bean 是由组件扫描注册、自动配置注册，还是用户 `@Bean` 方法注册。很多时候问题不在启动代码，而在某个依赖的自动配置条件或属性绑定。

## 延伸阅读

- [Spring Boot 自动配置](/backend/springboot/auto-configuration.html)：启动时容器里为什么会出现这些 Bean。
- [Spring AOP](/backend/spring/aop.html)：代理对象在 Bean 初始化后创建，会影响启动和调用行为。
- [REST API 设计：从资源到错误响应](/backend/springboot/api-design.html)：应用启动之后，对外契约要经得起调用方推敲。
- 返回 [后端笔记](/backend/)。
