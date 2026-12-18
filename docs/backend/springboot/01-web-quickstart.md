---
title: Spring Boot Web 入门程序
order: 1
---

# Spring Boot Web 入门程序

> 一句话先记住：Spring Boot 就是 Java 后端开发的「傻瓜式工具箱 + 懒人套餐」——常用的配置和依赖都帮你准备好，你少折腾，快点把网站的后台跑起来。

---

## 📌 复习卡（30 秒）

| 项 | 内容 |
| --- | --- |
| 一句话 | 新建 Spring Boot Web 项目，写一个 Controller，启动后浏览器就能访问 |
| 3 个关键词 | 起步依赖 / 自动配置 / 内嵌 Tomcat |
| 一行摘要 | 勾 Spring Web → 写 `/hello` 接口 → 跑启动类 → 访问 `localhost:8080` |
| 掌握度 | 🟡 在学 |
| 首次学习 | 2026-12-18 |

---

## 1. 先做出一个最小 Web 项目

### 1.1 新建 Spring Boot 工程

打开 IDEA → 新建 Spring Boot 模块。语言选 Java，构建工具选 Maven，JDK 用 17，项目名可以自己起（这里叫 `springboot-web-quickstart`）。

<img src="/images/springboot-web-create.png" alt="在 IDEA 中新建 Spring Boot 模块" width="960" height="872" />

> 如果新建项目时官方的脚手架 `start.spring.io` 连不上，可以在 New Module 的 Server URL 里换成阿里云的：<https://start.aliyun.com>。

### 1.2 勾选 Spring Web

在依赖里勾选 **Spring Web**。它会把做 Web 接口需要的依赖一起带进来，也会带来自动配置。

<img src="/images/springboot-web-dependencies.png" alt="新建 Spring Boot 模块时勾选 Spring Web" width="960" height="877" />

> 简单记：**starter = 套餐**。勾一个 Spring Web，常用的 Web 依赖就一起到位了。

### 1.3 写一个 HelloController

新建一个 `HelloController` 类。把 Controller 想成前台的接待员：浏览器来请求，它负责返回结果。

```java
@RestController // 告诉 Spring：这个类负责处理请求，返回值直接给浏览器
public class HelloController {

    @RequestMapping("/hello") // 请求地址是 /hello
    public String hello(String name) {
        return "Hello " + name + "~";
    }
}
```

这段代码在干什么：

- `@RestController`：把这个类交给 Spring 管理，专门接收请求；方法返回的字符串会直接显示在浏览器上。
- `@RequestMapping("/hello")`：浏览器访问 `/hello` 时，交给下面的 `hello` 方法处理。
- 参数 `String name`：自动接住网址里 `?name=xxx` 传来的值。
- 返回值：拼成 `Hello jiang~` 返回给浏览器。

> 小提醒：`HelloController` 要放在启动类所在的包或它的子包里（例如都在 `com.jiang` 下面），Spring Boot 启动时才能扫到它；放到外面访问会 404。
>
> `import` 语句让 IDEA 自动补全就行，这里只写核心代码。

### 1.4 启动类：整个程序的开关

```java
@SpringBootApplication // 启动类的标志
public class SpringbootWebQuickstartApplication {

    public static void main(String[] args) {
        SpringApplication.run(SpringbootWebQuickstartApplication.class, args);
    }
}
```

- `@SpringBootApplication`：Spring Boot 的启动类注解。它会让 Spring Boot 自动配置，并扫描启动类同包和子包里的类。
- `main` 方法：程序的入口。
- `SpringApplication.run(...)`：真正启动项目，把内嵌的 Tomcat 服务器跑起来。
- 启动成功后，控制台会看到类似 `Tomcat started on port 8080` 的日志。

> Spring Boot 自带 Tomcat，不用自己另外装服务器。

### 1.5 浏览器访问

运行 `SpringbootWebQuickstartApplication`，然后在浏览器打开：

`http://localhost:8080/hello?name=jiang`

页面会显示：

`Hello jiang~`

把网址拆开看：

- `localhost`：本机
- `8080`：端口，Spring Boot Web 默认用 8080
- `/hello`：Controller 里配的路径
- `?name=jiang`：传给 `hello` 方法的参数

### 1.6 为什么一个 main 方法就能启动 Web 应用？

真正负责启动 Web 的是 `spring-boot-starter-webmvc`；另一个 `spring-boot-starter-webmvc-test` 只在测试时用，不参与启动。

能启动，是下面三样东西一起配合：

1. **起步依赖**：`spring-boot-starter-webmvc` 把 Spring MVC 和 Tomcat 一起带进来。
2. **自动配置**：启动类上的 `@SpringBootApplication` 让 Spring Boot 看到你引入了 Web 依赖，就自动把 Spring MVC 和 Tomcat 配好，不用自己写一堆配置。
3. **启动按钮**：`main` 方法里的 `SpringApplication.run(...)` 真正把项目跑起来。

<img src="/images/springboot-web-dependency-tree.png" alt="Maven 依赖树：spring-boot-starter-webmvc 带出了 Tomcat 依赖" width="840" height="645" />

看图：`spring-boot-starter-webmvc` 下面有 `spring-boot-starter-tomcat`、`tomcat-embed...`，所以不用自己装 Tomcat；下面那个标了 `test` 的依赖只在测试时用。

Tomcat 启动后会监听 8080 端口，我们的 `HelloController` 就跑在它里面；浏览器访问 `localhost:8080/hello?name=jiang`，就是访问这个服务器。

> 一句话记：**starter 把 Tomcat 带进来，`@SpringBootApplication` 自动配好，`main` 一按就启动。**

> 如果启动时报 `Port 8080 was already in use`：说明 8080 被别的程序占用了。先关掉那个程序；或者在 `src/main/resources/application.properties` 里加一行 `server.port=8081`，再访问 `localhost:8081`。

---

## 2. Maven 的父工程是干嘛的？

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
    <relativePath/>
</parent>
```

把它想成项目的「总管家」：

- 统一管理依赖版本：下面写依赖时不用写版本号，它会帮你选合适的版本。
- 统一配置 Maven：编译、打包、编码等都有默认设置。
- 让 Spring 相关依赖的版本互相匹配，少出现版本冲突。

> `<relativePath/>` 留空，意思是父工程去 Maven 仓库里找，不在本地的上一级目录找。

---

## 3. `<scope>test</scope>` 是什么意思？

```xml
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-webmvc-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

- 第一个 `spring-boot-starter-webmvc`：正常写 Web 接口要用的依赖。
- 第二个 `spring-boot-starter-webmvc-test`：写测试代码时用的依赖。新建 Spring Boot 项目时通常会自带它。
- `<scope>test</scope>`：只给测试用。
  - 只在 `src/test/java` 里的测试代码能用；
  - 不会打进最终生成的 jar 包；
  - 在 `src/main/java` 的业务代码里不能用。
- 打个比方：它是「考试时用的工具」，做完题（打包发布）时不会带走。

---

## 4. 三个外号，帮你记

- **parent** = 项目总管家：管版本、管配置。
- **starter** = 套餐包：勾一个，常用依赖一起到位。
- **scope=test** = 考试专用工具：只在测试时能用，不进最终成品。

---

## 5. 自测清单

- ☐ 不看笔记，说出 Spring Boot 是什么。
- ☐ 说出新建 Web 项目要勾哪个依赖。
- ☐ 能写出一个最简单的 `HelloController`，并说出 `@RestController`、`@RequestMapping` 在干什么。
- ☐ 说出启动类上是哪个注解，`main` 方法里用什么启动项目。
- ☐ 说出 Maven 父工程的两个作用。
- ☐ 说出 `<scope>test</scope>` 是什么意思。
- ☐ 解释 `http://localhost:8080/hello?name=jiang` 里每一部分。
- ☐ 说出为什么一个 `main` 方法就能启动 Web 应用。
- ☐ 如果启动时报 8080 端口被占用，知道怎么处理。

---

## 🔁 复习记录

| 日期 | 复习方式 | 结果 |
| --- | --- | --- |
| 2026-12-18 | 首次学习：新建工程、写 `/hello` 接口、启动并访问 | 能跑通；父工程和 `scope=test` 还需要再记 |
|  |  |  |
