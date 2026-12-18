---
title: Spring AOP
order: 2
---

# Spring AOP

AOP（面向切面编程）用来把日志、事务、权限、缓存这类横切逻辑从业务代码里抽出来。Spring 通过代理在方法调用前后织入这些逻辑。

## 横切关注点

事务、日志和权限检查往往散布在许多方法里。AOP 把它们收拢到一个切面中：

```java
@Aspect
@Component
public class AuditAspect {
    @Around("@annotation(com.example.Audit)")
    public Object record(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.nanoTime();
        try {
            return joinPoint.proceed();
        } finally {
            System.out.println(joinPoint.getSignature() + " took " + (System.nanoTime() - start) + "ns");
        }
    }
}
```

### 切点表达式

| 表达式 | 匹配范围 |
| --- | --- |
| `execution(* com.example.service..*(..))` | 指定包及子包下的所有方法 |
| `@annotation(Audit)` | 标了 `@Audit` 的方法 |
| `within(NoteService)` | 某个类内部的方法 |
| `@within(Transactional)` | 标了注解的类中的所有方法 |

## 代理方式与限制

- Spring AOP 基于代理：目标类实现接口时默认使用 JDK 动态代理，否则使用 CGLIB。
- 同一个类内部的自调用不会经过代理，因此切面可能不生效。
- `private` 方法和构造器不能被代理，切点不会命中。
- 事务、缓存等注解只有经过代理调用才会生效；排查问题时先确认调用是否穿过了代理对象。

## 使用边界

- 切面只做与业务无关的通用逻辑，不要用切面隐藏核心业务流程。
- 切面里的异常要谨慎处理，尤其是 `@Around`，不要吞掉业务异常。
- 为切面记录必要上下文即可，避免把敏感参数写进日志。

## 延伸阅读

- [Spring IoC 与依赖注入](/backend/spring/ioc.html)：代理对象同样由容器管理。
- [Spring Boot 自动配置](/backend/springboot/auto-configuration.html)：事务、缓存等切面是如何被自动装配的。
- [Java 反射](/backend/java/reflection.html)：代理与调用分发的底层能力之一。
- 返回 [后端笔记](/backend/)。
