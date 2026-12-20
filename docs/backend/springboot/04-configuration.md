---
title: Spring Boot 配置
order: 4
---

# Spring Boot 配置

> 一句话先记住：同一个配置可以写在好几个地方，**谁优先级高就听谁的**——命令行参数 > Java 系统属性 > 配置文件；配置文件之间是 properties > yml > yaml。

---

## 📌 复习卡（30 秒）

| 项 | 内容 |
| --- | --- |
| 一句话 | 配置可以写在配置文件、Java 系统属性、命令行参数里，优先级高的说了算 |
| 3 个关键词 | 配置文件 / 系统属性 / 命令行参数 |
| 一行摘要 | 优先级：命令行参数 > Java 系统属性 > 配置文件；配置文件：properties > yml > yaml |
| 掌握度 | 🟡 在学 |
| 首次学习 | 2026-12-20 |

---

## 1. 配置写在哪儿？

同一个配置（比如端口号 `server.port`），Spring Boot 允许你写在三个地方：

1. **配置文件**：`application.properties`、`application.yml`、`application.yaml`
2. **Java 系统属性**：`-Dserver.port=9000`
3. **命令行参数**：`--server.port=10010`

它们不是只能选一个，可以同时存在。**如果同一个配置写了好几处，就按优先级决定听谁的。**

### 1.1 三种配置文件

配置文件一般放在 `src/main/resources` 下面。Spring Boot 支持三种后缀：

| 文件名 | 优先级 | 说明 |
| --- | --- | --- |
| `application.properties` | 最高（1） | `key=value` 的写法 |
| `application.yml` | 中间（2） | 推荐、主流；用缩进分层，写起来更清楚 |
| `application.yaml` | 最低（3） | 和 `.yml` 是同一种格式，只是后缀不同 |

同一个端口，用两种写法长这样：

```properties
# application.properties
server.port=8080
```

```yaml
# application.yml
server:
  port: 8080
```

> 优先级的意思是：**同一个配置在多个文件里都写了，听优先级高的那个。**
>
> 比如 `application.properties` 写 `server.port=8081`，`application.yml` 写 `server.port=8082`，最后生效的是 **8081**。

---

## 2. 除了配置文件，还有两种方式

### 2.1 Java 系统属性

- 写法：`-Dserver.port=9000`
- 在 IDEA 里写到 **VM options** 里（见第 3 节）。
- 优先级比配置文件高。

### 2.2 命令行参数

- 写法：`--server.port=10010`
- 在 IDEA 里写到 **Program arguments** 里（见第 3 节）。
- **优先级最高**，比 Java 系统属性和配置文件都高。

### 2.3 优先级总表

| 配置方式 | 优先级 | IDEA 里写在哪 | 运行 jar 时怎么写 |
| --- | --- | --- | --- |
| 命令行参数 | 最高 | Program arguments | `java -jar xxxx.jar --server.port=10010` |
| Java 系统属性 | 中间 | VM options | `java -Dserver.port=9000 -jar xxxx.jar` |
| 配置文件 | 最低 | 文件里 | 放在 `src/main/resources` |

> 一句话记：**越「临时」的优先级越高**——命令行参数只在这一次启动有效，所以它最大。

举个例子：如果三个地方都写了端口：

```text
application.properties：server.port=8080
VM options：-Dserver.port=9000
Program arguments：--server.port=10010
```

最后项目会跑在 **10010** 端口，因为 Program arguments（命令行参数）优先级最高。

---

## 3. 在 IDEA 里怎么设置？

### 第一步：打开 Edit Configurations...

点启动按钮旁边的下拉箭头，选 **Edit Configurations...**。

<img src="/images/springboot-config-edit.png" alt="点击 Edit Configurations 打开运行配置" width="640" height="216" />

### 第二步：把两个选项显示出来

点右上角的 **Modify options**（会弹出 **Add Run Options** 菜单），勾选：

- **Add VM options**
- **Program arguments**

<img src="/images/springboot-config-options.png" alt="勾选 Add VM options 和 Program arguments" width="960" height="639" />

### 第三步：填上参数

- **VM options** 里填：`-Dserver.port=9000`
- **Program arguments** 里填：`--server.port=10010`
- 点 **Apply** → **OK**，再启动。

<img src="/images/springboot-config-vm-args.png" alt="在 VM options 和 Program arguments 中分别填写参数" width="800" height="691" />

> 这样启动后，最终生效的是 **10010**（Program arguments 优先级最高）。

---

## 4. 打成 jar 包后怎么运行？

### 4.1 常规运行

```bash
java -jar xxxx.jar
```

### 4.2 用 Java 系统属性改端口

```bash
java -Dserver.port=9000 -jar xxxx.jar
```

### 4.3 用命令行参数改端口

```bash
java -jar xxxx.jar --server.port=10010
```

> 位置别写反：`-D...` 是给 JVM 的，要写在 `-jar` **前面**；`--...` 是传给应用的，要写在 jar 包 **后面**。

如果两个都写：

```bash
java -Dserver.port=9000 -jar xxxx.jar --server.port=10010
```

最终端口还是 **10010**，因为命令行参数优先级更高。

---

## 5. 记忆抓手

- 优先级 = **「临时」>「永久」**：命令行参数（最临时）> Java 系统属性 > 配置文件。
- 配置文件之间 = **properties > yml > yaml**。
- `-D` = 给 **JVM** 的，写在 `-jar` **前面**；`--` = 给 **应用** 的，写在 jar **后面**。
- IDEA 里：`-D` 放 **VM options**，`--` 放 **Program arguments**。

---

## 6. 自测清单

- ☐ 不看笔记，说出 Spring Boot 三种配置文件的格式和优先级。
- ☐ 说出 `-Dserver.port=9000` 和 `--server.port=10010` 分别是什么，写在哪里。
- ☐ 说出命令行参数、Java 系统属性、配置文件的优先级顺序。
- ☐ 在 IDEA 里能分别找到 VM options 和 Program arguments。
- ☐ 能写出运行 jar 包的命令，并用系统属性或命令行参数改端口。
- ☐ 说出 `-D...` 和 `--...` 在命令里的位置有什么不同。

---

## 🔁 复习记录

| 日期 | 复习方式 | 结果 |
| --- | --- | --- |
| 2026-12-20 | 首次学习 | …… |
|  |  |  |
