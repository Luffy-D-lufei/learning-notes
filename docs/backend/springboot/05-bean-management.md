---
title: Bean 管理
order: 5
---

# Bean 管理

> 一句话先记住：Spring 的 IOC 容器就像一个「对象仓库」，仓库里的对象叫 **Bean**；Bean 是「一个大家共用」还是「每次拿新的」，由**作用域**决定；不是自己写的类，用 **@Bean** 方法放进仓库。

---

## 📌 复习卡（30 秒）

| 项 | 内容 |
| --- | --- |
| 一句话 | Bean 的作用域决定「一个对象还是多个对象」，`@Lazy` 决定「什么时候创建」，`@Bean` 用来管理第三方类 |
| 3 个关键词 | 作用域 / 单例与多例 / `@Bean` |
| 一行摘要 | 默认单例、启动时创建；`@Scope("prototype")` 每次拿新的；`@Lazy` 用到才创建；第三方类用 `@Bean` |
| 掌握度 | 🟡 在学 |
| 首次学习 | 2026-12-20 |

---

## 1. Bean 作用域是什么？

Bean 的**作用域（Scope）**回答一个问题：

> **这个 Bean 在容器里，是大家共用一个，还是每次用都给你一个新的？**

打个比方：

- **单例（singleton）** = 办公室里只有一台打印机，谁用都是同一台。
- **多例（prototype）** = 每人发一个计算器，各用各的，互不影响。

Spring 支持 5 种作用域：

| 作用域 | 大白话 | 什么时候用 |
| --- | --- | --- |
| `singleton` | 容器里只有**一个**实例（默认） | 绝大多数情况 |
| `prototype` | 每次向容器要，都会**新建一个** | 每个对象都要保存自己的一份数据 |
| `request` | 一次请求一个 | 每个请求一份数据（Web 环境） |
| `session` | 一个用户会话一个 | 每个用户一份数据（Web 环境） |
| `application` | 整个网站一个 | 整个应用共用一份（Web 环境） |

> 后三种（`request`、`session`、`application`）只有在 Web 项目里才会生效。

---

## 2. 默认的单例 Bean：什么时候创建？

**默认是单例**：整个容器里只有一个。

**默认在项目启动的时候就创建好**，创建完放进 IOC 容器里，后面谁要就直接拿。

如果希望「用到的时候才创建」，在类上加 `@Lazy`：

```java
@Component
@Lazy // 第一次用到时才创建
public class MyBean {
}
```

> 一句话：**不加 `@Lazy`：启动就创建；加了 `@Lazy`：第一次用才创建。**

---

## 3. 改成多例：`@Scope("prototype")`

在类上加 `@Scope("prototype")`，这个 Bean 就不再是单例了：**每次向容器要，都会创建一个新的对象**。

```java
@Component
@Scope("prototype") // 每次拿都是新的
public class MyBean {
}
```

> 平时默认单例就够用，只有「每个对象都要各存一份数据」时才需要多例。

---

## 4. 一个一看就懂的实例：计数器

先写一个很简单的 `Counter`：

```java
@Component
// @Scope("prototype")   // 想看多例，就去掉这一行开头的两个斜杠
public class Counter {

    private int count = 0;

    public int add() {
        count++;
        return count;
    }
}
```

再写一个 Controller，**从容器里拿两次 Counter**：

```java
@RestController
public class CounterController {

    @Autowired
    private ApplicationContext context; // ApplicationContext 就是 IOC 容器

    // 看看两次拿到的是不是同一个对象
    @RequestMapping("/test")
    public String test() {
        Counter c1 = context.getBean(Counter.class); // 拿第 1 次
        Counter c2 = context.getBean(Counter.class); // 拿第 2 次

        return "c1 和 c2 是同一个对象吗？" + (c1 == c2);
    }

    // 看看两个对象的 count 是不是共用的
    @RequestMapping("/test2")
    public String test2() {
        Counter c1 = context.getBean(Counter.class);
        Counter c2 = context.getBean(Counter.class);

        return "c1.add() = " + c1.add() + "，c2.add() = " + c2.add();
    }
}
```

访问 `http://localhost:8080/test` 和 `http://localhost:8080/test2`，结果是这样：

| Counter 上的注解 | `/test` | `/test2`（第一次访问） | 说明 |
| --- | --- | --- | --- |
| 只有 `@Component`（默认单例） | `true` | `c1.add() = 1，c2.add() = 2` | `c1` 和 `c2` 是同一个对象，`count` 共用 |
| 加了 `@Scope("prototype")`（多例） | `false` | `c1.add() = 1，c2.add() = 1` | `c1` 和 `c2` 是两个对象，各数各的 |

> 单例再访问一次 `/test2`，会变成 `3` 和 `4`，因为 `count` 一直在累加；多例每次访问都是 `1` 和 `1`，因为每次都是新对象。

> 一句话记：**单例 = 同一份数据；多例 = 各用各的数据。**

---

## 5. 什么时候用单例，什么时候用多例？

| 情况 | 用哪个 | 为什么 |
| --- | --- | --- |
| 对象里**不需要存数据**（无状态） | 单例（默认） | 一个对象就够用，省内存 |
| 每个对象都要**保存自己的一份数据**（有状态） | 多例 | 各存各的，互不影响 |

- **无状态** = 类里没有保存数据的成员变量，方法用完就完。
- **有状态** = 类里有成员变量保存数据，比如上面的 `private int count = 0;`。

> 平时写的 Controller、Service、Dao 大多是无状态的，所以默认单例就够用。

---

## 6. 单例 Bean 线程安全吗？

**看两件事：有没有状态 + 是什么作用域。**

| 情况 | 线程安全吗 | 为什么 |
| --- | --- | --- |
| 单例 + 无状态 | ✅ 通常安全 | 大家只是调用方法，不改共享数据 |
| 单例 + 有状态 | ⚠️ 可能不安全 | 多个线程同时改同一个 `count`，可能把数据算乱 |
| 多例 | 各用各的 | 每次拿新对象，数据不共享；只要不把同一个对象传给别的线程，就互不影响 |

### 面试常问

**问：Spring 容器的 Bean 是单例的还是多例的？单例的 Bean 什么时候实例化？**

答：默认是**单例**；默认在**项目启动时**实例化（加 `@Lazy` 后变成第一次使用时创建）。

**问：Spring 容器的 Bean 是线程安全的吗？**

答：**不一定**，取决于 Bean 有没有状态、是什么作用域：
- 单例 + 无状态：通常线程安全；
- 单例 + 有状态：多个线程同时操作，可能数据不一致，线程不安全。

---

## 7. 第三方 Bean：用 @Bean

如果对象来自**第三方**（不是你自己写的类），你没法在它的类上加 `@Component`，这时就用 `@Bean`。

做法：在启动类（或配置类）里写一个方法，方法上加 `@Bean`，**方法的返回值**就会被放进 IOC 容器，成为 Bean。

```java
@SpringBootApplication
public class SpringbootWebConfigApplication {

    @Bean // 把方法返回的对象交给 IOC 容器管理
    public AliyunOSSOperator aliyunOSSOperator(AliyunOSSProperties ossProperties) {
        return new AliyunOSSOperator(ossProperties);
    }
}
```

怎么读这段代码：

- `@Bean`：告诉 Spring「这个方法的返回值，请帮我管起来」。
- 方法名 `aliyunOSSOperator`：默认就是 Bean 的名字。
- 参数 `AliyunOSSProperties ossProperties`：如果这个 Bean 还需要别的 Bean，**直接写在方法参数里**，容器会按类型自动传进来（自动装配）。
- `return new AliyunOSSOperator(ossProperties)`：真正创建对象的地方。

如果想自己指定 Bean 的名字，用 `name` 或 `value`：

```java
@Bean(name = "oss") // 也可以写成 @Bean("oss") 或 @Bean(value = "oss")
public AliyunOSSOperator aliyunOSSOperator(AliyunOSSProperties ossProperties) {
    return new AliyunOSSOperator(ossProperties);
}
```

> 不指定名字时，**Bean 的名字就是方法名**。

---

## 8. 记忆抓手

- `Bean` = **仓库里的对象**，由 Spring 管。
- `singleton` = **一台公用打印机**：整个容器一个（默认）。
- `prototype` = **每人一个新计算器**：每次拿都是新的。
- `@Lazy` = **用到再拿**：不加就启动时创建。
- `有状态` = 类里存了数据（如 `count`）；`无状态` = 不存数据。
- `单例 + 无状态` = 通常线程安全；`单例 + 有状态` = 可能不安全。
- `@Bean` = **第三方类的上架方法**：把方法返回值交给容器；默认 Bean 名 = 方法名。

---

## 9. 自测清单

- ☐ 说出 Spring 的 5 种 Bean 作用域，哪三种只在 Web 环境生效。
- ☐ 说出默认作用域是什么、什么时候创建，`@Lazy` 是干嘛的。
- ☐ 说出 `@Scope("prototype")` 的效果。
- ☐ 说出单例和多例分别在什么场景用。
- ☐ 用自己的话说出「有状态」和「无状态」，以及单例 Bean 什么时候线程不安全。
- ☐ 说出第三方类为什么要用 `@Bean`，`@Bean` 方法怎么写、参数怎么来的、Bean 名字默认是什么。

---

## 🔁 复习记录

| 日期 | 复习方式 | 结果 |
| --- | --- | --- |
| 2026-12-20 | 首次学习 | …… |
|  |  |  |
