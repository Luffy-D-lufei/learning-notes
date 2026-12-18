---
title: Spring Boot 自动配置
order: 2
---

# Spring Boot 自动配置

自动配置的目标不是“神秘地帮你做完一切”，而是根据依赖和属性，在合适的条件下注册一组默认 Bean，让你只在需要时覆盖。

## 自动配置如何生效

1. `@SpringBootApplication` 包含 `@EnableAutoConfiguration`。
2. Spring Boot 从依赖的 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` 读取候选配置类。
3. 每个候选配置类按条件注解决定是否生效，例如类路径是否存在某个类、是否缺少某个 Bean、某个属性是否开启。
4. 生效的配置类注册默认 Bean；用户自己声明的同类型 Bean 通常优先。

### 条件装配

```java
@AutoConfiguration
@ConditionalOnClass(NoteRepository.class)
public class NoteAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean
    public NoteService noteService(NoteRepository repository) {
        return new NoteService(repository);
    }
}

@Bean
@ConditionalOnProperty(name = "notes.cache.enabled", havingValue = "true")
public NoteCache noteCache() {
    return new NoteCache();
}
```

`@ConditionalOnMissingBean` 是覆盖默认行为的关键：用户只要声明自己的 Bean，自动配置就会退让。

## 排查自动配置

| 问题 | 排查方式 |
| --- | --- |
| 不知道哪些自动配置生效 | 启动时加 `--debug`，查看 Condition Evaluation Report |
| 自定义 Bean 没有覆盖默认值 | 检查条件是否满足、Bean 类型与名称是否一致 |
| 某个依赖引入后行为变化 | 对比加入依赖前后的自动配置报告 |
| 想彻底关闭某项自动配置 | 用 `@SpringBootApplication(exclude = ...)` 或属性排除 |

## 覆盖的优先顺序

- 用户通过 `@Bean` 或组件扫描声明的 Bean 优先于自动配置。
- 自动配置类之间可以通过 `@AutoConfigureBefore` / `@AutoConfigureAfter` 控制顺序。
- 能用配置属性解决时，不要复制整个自动配置类；只覆盖必要的 Bean。

## 延伸阅读

- [Spring Boot 启动流程](/backend/springboot/startup.html)：自动配置是在启动过程的哪个阶段发生的。
- [Spring IoC 与依赖注入](/backend/spring/ioc.html)：自动配置最终仍然是在注册和装配 Bean。
- [REST API 设计：从资源到错误响应](/backend/springboot/api-design.html)：配置好 Web 层之后，下一步是把接口契约设计清楚。
- 返回 [后端笔记](/backend/)。
