---
title: 三层架构
order: 3
---

# 三层架构

> 一句话先记住：一个 Web 请求就像去饭店吃饭——**Controller 是服务员**（接单、上菜），**Service 是厨师**（按菜谱做菜），**Dao 是仓库管理员**（取食材、存食材）。各干各的，换掉其中一个，别的不用跟着改。

---

## 📌 复习卡（30 秒）

| 项 | 内容 |
| --- | --- |
| 一句话 | 把代码分成 Controller / Service / Dao 三层，各干各的事，层与层通过接口打交道 |
| 3 个关键词 | 分层解耦 / 高内聚低耦合 / IOC + DI |
| 一行摘要 | Controller 接请求 → Service 写业务 → Dao 碰数据；对象交给 Spring 容器管，用 @Autowired 注入 |
| 掌握度 | 🟡 在学 |
| 首次学习 | 2026-12-20 |

---

## 1. 为什么要分层？

如果所有代码都写在 Controller 里，会变成这样：

```java
@RestController
public class UserController {

    @RequestMapping("/users")
    public User getById(Integer id) {
        // 1. 接参数
        // 2. 写业务规则
        // 3. 查数据库
        // 4. 拼返回值
        // ……全塞在一个方法里
    }
}
```

问题：

- **代码拥挤**：一个方法啥都干，越写越长。
- **复用性差**：业务逻辑和 Controller 绑在一起，别的地方想用只能复制粘贴。
- **维护性差**：改一小块，要在一大段代码里找半天。

解决办法：**分层解耦**——把不同的事分给不同的层。

### 单一职责原则

**每个接口、每个类、每个方法只做一件事。**

好处：复杂度低、可读性强、扩展性高。

---

## 2. 三层架构：三个角色

| 层 | 名字 | 干什么 | 打个比方 |
| --- | --- | --- | --- |
| Controller | 控制层 | 接收前端发来的请求，处理请求，并响应数据 | 服务员：接单、上菜 |
| Service | 业务逻辑层 | 处理具体的业务逻辑 | 厨师：按菜谱做菜 |
| Dao | 数据访问层 | 负责数据访问操作，包括增删改查 | 仓库管理员：取食材、存食材 |

请求的路线：

```text
浏览器 → Controller → Service → Dao → 数据库
浏览器 ← Controller ← Service ← Dao ← 数据库
```

### 2.1 代码示例：查一个用户

假设要做「根据 id 查用户」这个功能，三层分别这么写。

**① UserController：只负责接请求、调 Service、返回结果**

```java
@RestController
public class UserController {

    private final UserService userService;

    // 构造函数注入：Spring 会把 UserService 传进来（第 8 节会讲）
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @RequestMapping("/users")
    public User getById(Integer id) {
        return userService.getById(id);
    }
}
```

**② UserService：业务层的接口**

```java
public interface UserService {
    User getById(Integer id);
}
```

**③ UserServiceImpl：业务层的实现**

```java
@Service
public class UserServiceImpl implements UserService {

    private final UserDao userDao;

    public UserServiceImpl(UserDao userDao) {
        this.userDao = userDao;
    }

    @Override
    public User getById(Integer id) {
        // 这里写业务逻辑；现在先简单点：直接让 Dao 去查
        return userDao.findById(id);
    }
}
```

**④ UserDao：数据访问层的接口**

```java
public interface UserDao {
    User findById(Integer id);
}
```

**⑤ UserDaoImpl：数据访问层的实现**

```java
@Repository
public class UserDaoImpl implements UserDao {

    // 演示用：用 Map 假装是一个数据库
    private final Map<Integer, User> database = new HashMap<>();

    public UserDaoImpl() {
        database.put(1, new User(1, "jiang"));
    }

    @Override
    public User findById(Integer id) {
        return database.get(id); // 真实项目里这里是查数据库
    }
}
```

**⑥ User：用户对象**

```java
public class User {

    private Integer id;
    private String name;

    public User(Integer id, String name) {
        this.id = id;
        this.name = name;
    }

    // getter、setter 省略（IDEA 可以自动生成）
}
```

运行后访问 `http://localhost:8080/users?id=1`，流程是：

1. 浏览器把请求发给 **UserController**。
2. Controller 调用 **UserService** 的 `getById(1)`。
3. Service 调用 **UserDao** 的 `findById(1)`。
4. Dao 把 id 为 1 的用户返回给 Service，再一路返回给 Controller。
5. Controller 把用户返回给浏览器（`@RestController` 会自动把对象转成 JSON）。

> 一句话记：**Controller 管「接和回」，Service 管「业务」，Dao 管「数据」。**

---

## 3. 面向接口编程

**调用方只认「接口标准」，不认「具体实现」；换实现，不用改调用方。**

看上面的例子：

- `UserController` 里的成员变量是 `UserService`（接口），不是 `UserServiceImpl`。
- `UserServiceImpl` 里的成员变量是 `UserDao`（接口），不是 `UserDaoImpl`。

所以以后把 `UserDaoImpl` 换成别的实现类，Controller 和 Service 的代码一行都不用改。

> 就像电脑的 USB 接口：电脑只提供标准接口，不管鼠标厂家内部怎么做。罗技、联想、雷蛇的鼠标只要符合 USB 标准，就能插上使用。换鼠标不用改电脑，换实现类不用改调用方。

但要注意：**接口只保证「能调用、返回类型对」，不保证业务结果一定正确**；结果对不对，还得靠实现代码和测试来保证。

---

## 4. 高内聚、低耦合

这是软件设计的原则，听起来吓人，其实就两句话：

| 词 | 大白话 | 在我们例子里 |
| --- | --- | --- |
| **耦合** | 两个类绑得有多紧 | Controller 只依赖 `UserService` 接口，不依赖具体实现 → 耦合低 |
| **内聚** | 一个类自己的事有多集中 | Controller 只接请求、调 Service、回结果；Service 只写业务；Dao 只碰数据 → 内聚高 |

- **低耦合**：面向接口编程，上层只依赖接口，不依赖具体实现；换实现类，上层调用方不用改。
- **高内聚**：每个类只做自己的事。`UserController` 只拿参数、调 Service、返回响应；业务逻辑放 Service；数据访问放 Dao。

> 一句话记：**高内聚低耦合 = 自己职责集中，别人少瞎掺和，层与层只通过接口打交道。**

---

## 5. IOC、DI、Bean 是什么？

| 名词 | 全称 | 大白话 |
| --- | --- | --- |
| **IOC** | Inversion of Control，控制反转 | 对象不再由我们自己 `new`，而是交给 Spring 容器创建和管理 |
| **DI** | Dependency Injection，依赖注入 | 容器在运行时，把对象需要的依赖（比如 Service 需要的 Dao）送进来 |
| **Bean** | — | IOC 容器里创建、管理的对象，就叫 Bean |

打个比方：

- **没有 IOC**：你自己买菜、做饭、洗碗。
- **有 IOC**：你把「做饭」交给食堂（容器），你只管吃。
- **DI**：食堂不光把饭做好，还把你要的菜直接端到你桌上（把你需要的对象送进来）。
- **Bean**：食堂里做好、管着的那一份份饭菜（容器里的对象）。

### 5.1 代码对比

**没有 IOC：自己 new**

```java
UserDao userDao = new UserDaoImpl();
UserService userService = new UserServiceImpl(userDao);
```

**有 IOC：交给 Spring**

```java
@Service
public class UserServiceImpl implements UserService {

    private final UserDao userDao;

    // Spring 创建 UserServiceImpl 时，会自动把容器里的 UserDao 传进来
    public UserServiceImpl(UserDao userDao) {
        this.userDao = userDao;
    }
}
```

> 一句话记：**IOC 是「对象交给容器管」，DI 是「容器把对象需要的东西送进来」，Bean 是「容器里管着的对象」。**

---

## 6. 怎么把类交给 IOC 容器管理？

在**类**上面加 `@Component`（注意：是加在实现类上，不是接口上）：

```java
@Component // 把这个类交给 IOC 容器管理
public class UserDaoImpl implements UserDao {
    // ……
}
```

为什么不能加在接口上？接口只是「标准」，真正干活的是实现类；容器要创建、管理的是实现类的对象。

### 6.1 衍生注解：更具体的 @Component

| 注解 | 加在哪 | 说明 |
| --- | --- | --- |
| `@Component` | 任意类 | 声明 Bean 的基础注解 |
| `@Controller` | 控制层类 | 衍生注解，专门标注控制层 |
| `@Service` | 业务层类 | 衍生注解，专门标注业务层 |
| `@Repository` | 数据访问层类 | 衍生注解，专门标注数据访问层（和 MyBatis 整合后用得少） |

> 示例里控制层用的是 `@RestController`（入门程序里那个），它也是控制层注解，和 `@Controller` 是一类；先记住「控制层放控制层注解」就行。

### 6.2 Bean 的名字

- 不指定名字时，默认是**类名首字母小写**。比如 `UserDaoImpl` → `userDaoImpl`。
- 也可以自己指定，在注解里写名字：

```java
@Repository("userDao") // 这个 Bean 的名字就叫 userDao
public class UserDaoImpl implements UserDao {
    // ……
}
```

### 6.3 注解要生效，还得被扫描到

声明 Bean 的注解要被组件扫描注解 `@ComponentScan` 扫描到，才会生效。

`@ComponentScan` 虽然没有显式配置，但其实已经包含在启动类的 `@SpringBootApplication` 里了。

默认扫描范围：**启动类所在包及其子包**。

> 所以这些类要放在启动类所在包或子包下面，不然扫不到。

---

## 7. @Autowired：从容器里把对象拿出来

`@Autowired` 的作用：程序运行时，自动在容器里查找**该类型**的 Bean 对象，并赋值给这个成员变量。

```java
@Service
public class UserServiceImpl implements UserService {

    @Autowired // 从容器里找 UserDao 类型的 Bean，赋给 userDao
    private UserDao userDao;

    @Override
    public User getById(Integer id) {
        return userDao.findById(id);
    }
}
```

- 默认**按类型**找：容器里有 `UserDao` 类型的 Bean，就注入进来。
- 前提是这个类已经被容器管理（比如加了 `@Service`），并且依赖的类也已经交给容器（比如加了 `@Repository`）。

---

## 8. @Autowired 的三种注入方式

| 方式 | 怎么写 | 优点 | 缺点 |
| --- | --- | --- | --- |
| 属性注入 | 直接加在成员变量上 | 代码简洁、方便快速开发 | 隐藏了类之间的依赖关系，可能破坏封装性（没有走 setter） |
| 构造函数注入（推荐） | 加在构造函数参数上 | 依赖关系清晰，提高代码的安全性 | 代码稍繁琐；构造参数太多会让构造函数臃肿 |
| setter 注入 | 加在 setter 方法上 | 保持封装性，依赖关系清晰 | 要多写 setter，代码量增加 |

### 8.1 属性注入

```java
@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserDao userDao;

    @Override
    public User getById(Integer id) {
        return userDao.findById(id);
    }
}
```

### 8.2 构造函数注入（推荐）

```java
@Service
public class UserServiceImpl implements UserService {

    private final UserDao userDao;

    // 当前类只有一个构造函数时，@Autowired 可以省略
    public UserServiceImpl(UserDao userDao) {
        this.userDao = userDao;
    }

    @Override
    public User getById(Integer id) {
        return userDao.findById(id);
    }
}
```

> 推荐原因：看构造函数就知道这个类依赖谁；依赖用 `final` 修饰，创建后不会被偷偷改掉。

### 8.3 setter 注入

```java
@Service
public class UserServiceImpl implements UserService {

    private UserDao userDao;

    @Autowired
    public void setUserDao(UserDao userDao) {
        this.userDao = userDao;
    }

    @Override
    public User getById(Integer id) {
        return userDao.findById(id);
    }
}
```

---

## 9. 同类型有多个 Bean 怎么办？

`@Autowired` 默认按类型注入。如果容器里**同一个类型有两个 Bean**，它不知道该用哪个，就会报错：

```text
required a single bean, but 2 were found
```

比如又写了一个实现类：

```java
@Repository
public class UserDaoImpl2 implements UserDao {
    // ……
}
```

这时 `UserDao` 类型就有两个 Bean：`userDaoImpl` 和 `userDaoImpl2`。

### 方案一：@Primary——标记首选

需要用哪个，就在哪个类上加 `@Primary`：

```java
@Repository
@Primary // 有多个 UserDao 时，优先用这个
public class UserDaoImpl implements UserDao {
    // ……
}
```

### 方案二：@Qualifier——注入时点名

在注入的地方用 `@Qualifier` 指定 Bean 的名字：

```java
@Autowired
@Qualifier("userDaoImpl2") // 点名要用 userDaoImpl2
private UserDao userDao;
```

### 方案三：@Resource——直接用名字注入

```java
@Resource(name = "userDaoImpl2") // 直接按名字找 Bean
private UserDao userDao;
```

> 一句话记：**多个同类型 Bean → `@Primary` 选首选，`@Qualifier` 点名，`@Resource` 按名字拿。**

---

## 10. @Autowired 和 @Resource 的区别

| | `@Autowired` | `@Resource` |
| --- | --- | --- |
| 来自哪个框架 | Spring 的注解 | JavaEE 的注解 |
| 默认按什么找 | 按**类型** | 按**名称** |

> 所以同类型有多个 Bean 时：`@Autowired` 要配合 `@Qualifier` 点名；`@Resource` 直接写名字就行。

---

## 11. 记忆抓手

- `三层架构` = **饭店**：Controller 服务员（接单、上菜），Service 厨师（做菜），Dao 仓库管理员（取食材）。
- `单一职责` = **一个类只干一件事**。
- `面向接口` = **USB 接口**：只认标准，不认厂家；换实现不用改调用方。
- `高内聚低耦合` = **各干各的、少拉拉扯扯**：自己的事集中，层与层只通过接口打交道。
- `IOC` = **对象交给 Spring 管**；`DI` = **Spring 把需要的东西送进来**；`Bean` = **被 Spring 管的对象**。
- `@Component` = **交给容器**；`@Autowired` = **从容器拿**。
- `属性注入` = 简单但藏依赖；`构造函数注入` = 推荐；`setter 注入` = 多写个 setter。
- `多个同类型 Bean` = `@Primary`（首选）、`@Qualifier`（点名）、`@Resource`（按名字）。

---

## 12. 自测清单

- ☐ 不看笔记，说出为什么要把代码分层。
- ☐ 说出 Controller、Service、Dao 各干什么，并用「饭店」打比方。
- ☐ 说出面向接口编程的好处，以及接口能保证什么、不能保证什么。
- ☐ 用自己的话说出「高内聚低耦合」。
- ☐ 说出 IOC、DI、Bean 分别是什么。
- ☐ 说出 `@Component` 及 `@Controller`、`@Service`、`@Repository` 的作用，注解加在哪里。
- ☐ 说出 Bean 默认名字怎么来的，怎么自己指定。
- ☐ 说出 `@ComponentScan` 是干嘛的，为什么平时不用自己写。
- ☐ 说出 `@Autowired` 三种注入方式的优缺点，推荐哪一种。
- ☐ 说出同类型有多个 Bean 时的三种解决办法。
- ☐ 说出 `@Autowired` 和 `@Resource` 的区别。

---

## 🔁 复习记录

| 日期 | 复习方式 | 结果 |
| --- | --- | --- |
| 2026-12-20 | 首次学习 | …… |
|  |  |  |
