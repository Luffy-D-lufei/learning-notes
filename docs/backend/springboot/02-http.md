---
title: HTTP 协议
order: 2
---

# HTTP 协议

> 一句话先记住：HTTP 是浏览器和服务器之间的「说话规矩」——浏览器怎么问（请求）、服务器怎么答（响应），都按这套格式来；Tomcat 再把这些格式翻译成 Java 对象，交给我们的 Controller。

---

## 📌 复习卡（30 秒）

| 项 | 内容 |
| --- | --- |
| 一句话 | 浏览器和服务器之间传数据的规矩：请求 + 响应 |
| 3 个关键词 | 请求 / 响应 / 无状态 |
| 一行摘要 | 请求和响应都分行、头、体；Tomcat 封装成 request / response 交给 Controller |
| 掌握度 | 🟡 在学 |
| 首次学习 | 2026-12-19 |

---

## 1. HTTP 是什么

**一句话：HTTP 是浏览器和服务器之间的「说话规矩」。**

- 全称 **HyperText Transfer Protocol**，中文叫**超文本传输协议**。
- 它规定了浏览器和服务器之间数据传输的规则。
- 浏览器（客户端）把数据发给服务器 → 叫**请求（Request）**。
- 服务器把数据回给浏览器 → 叫**响应（Response）**。
- 双方都遵守同一套规范，才能互相解析、互相看懂。

用点外卖打个比方：

- 你（浏览器）告诉商家（服务器）要吃什么 → 请求。
- 商家（服务器）把做好的东西送回来 → 响应。
- 菜单、地址、备注都写在固定的格子里，商家不用猜 → 这就是 HTTP 规定的格式。

> 记住方向：**浏览器 → 服务器 = 请求；服务器 → 浏览器 = 响应。**

---

## 2. HTTP 的三个特点

### 2.1 基于 TCP 协议：面向连接，传输可靠

HTTP 基于 TCP 协议：先建立连接再传数据，丢了会重发，所以传输是可靠的。

> 注意：可靠 ≠ 安全。HTTP 本身是明文，要加密得用 HTTPS。

### 2.2 请求-响应模型：一问一答

一次请求对应一次响应。

### 2.3 无状态：不记事

HTTP 是无状态的：对事务处理没有记忆能力，每次请求-响应都是独立的。

- **缺点**：多次请求之间不能共享数据。
- **优点**：速度快。

---

## 3. 请求数据格式

一次请求分三部分：**请求行、请求头、请求体**。

```http
POST /hello HTTP/1.1
Host: localhost:8080
User-Agent: Mozilla/5.0
Accept: text/html
Accept-Encoding: gzip
Accept-Language: zh-CN
Content-Type: application/x-www-form-urlencoded
Content-Length: 10

name=jiang
```

- 第一行是**请求行**，中间几行是**请求头**，最后是**请求体**。

### 3.1 请求行

请求行写三样东西：**请求方式、资源路径、协议版本**。

例如 `POST /hello HTTP/1.1`：

- `POST`：请求方式
- `/hello`：资源路径
- `HTTP/1.1`：协议版本

### 3.2 请求头

请求头是浏览器给服务器的一些说明。常见的有：

| 请求头 | 大白话 |
| --- | --- |
| `Host` | 请求的主机名 |
| `User-Agent` | 浏览器（客户端）的版本等信息 |
| `Accept` | 浏览器能接收的资源类型，如 `text`、`application` |
| `Accept-Encoding` | 浏览器可以支持的压缩类型，如 `gzip` |
| `Accept-Language` | 浏览器偏好的语言 |
| `Content-Type` | 请求主体的数据类型（请求体的数据格式） |
| `Content-Length` | 请求主体的大小（字节） |

### 3.3 请求体

**POST 请求**把要发的数据放在请求体里。比如上面例子里的 `name=jiang`。

---

## 4. GET 和 POST 的区别

|  | GET | POST |
| --- | --- | --- |
| 数据放哪 | 拼在 URL 后面 | 放在请求体里 |
| 大小 | 在浏览器中是有限的（受 URL 长度限制） | 放在请求体里，一般不受 URL 长度限制（但服务器也有大小上限，不是无限） |

> 记不住就记这一句：**GET 把数据写在地址上，POST 把数据装在请求体里。**

---

## 5. 请求数据获取：HttpServletRequest

浏览器发来的请求数据，**Tomcat 已经帮我们解析好**，并封装成了一个对象：`HttpServletRequest`（请求对象）。

在 Controller 方法里把它写成参数，Spring 就会把它传进来：

```java
@RequestMapping("/request")
public String request(HttpServletRequest request) {
    // 方法体里直接用 request 拿数据
}
```

这样程序员不用自己去读、去拆 HTTP 协议，写 Web 开发更方便。

### 5.1 常用方法

| 想获取什么 | 代码 | 例子结果 |
| --- | --- | --- |
| 请求方式 | `request.getMethod()` | `GET` |
| 完整 URL | `request.getRequestURL()` | `http://localhost:8081/request` |
| 资源路径（URI） | `request.getRequestURI()` | `/request` |
| 协议版本 | `request.getProtocol()` | `HTTP/1.1` |
| 请求参数 | `request.getParameter("name")` | `jiang` |
| 请求头 | `request.getHeader("Accept")` | `text/html, ...` |

### 5.2 完整代码

```java
@RequestMapping("/request")
public String request(HttpServletRequest request) {

    // 1. 获取请求方式
    String method = request.getMethod();
    System.out.println("请求方式:" + method);
    // 请求方式:GET

    // 2. 获取请求 URL 地址
    String requestURL = request.getRequestURL().toString();
    System.out.println("请求url地址:" + requestURL);
    // 请求url地址:http://localhost:8081/request

    String requestURI = request.getRequestURI();
    System.out.println("请求uri地址:" + requestURI);
    // 请求uri地址:/request

    // 3. 获取请求协议
    String protocol = request.getProtocol();
    System.out.println("请求协议:" + protocol);
    // 请求协议:HTTP/1.1

    // 4. 获取请求参数 - name
    String name = request.getParameter("name");
    System.out.println("获取请求参数:" + name);
    // 获取请求参数:jiang

    // 5. 获取请求头 - Accept
    String accept = request.getHeader("Accept");
    System.out.println("获取请求头:" + accept);
    // 获取请求头:text/html,application/xhtml+xml,...

    return "OK";
}
```

> 小提醒：`getRequestURL()` 拿到的是完整地址，`getRequestURI()` 拿到的只是 `/request` 这一段路径；`getParameter()` 拿参数，`getHeader()` 拿请求头。

---

## 6. 响应数据格式

一次响应也分三部分：**响应行、响应头、响应体**。

```http
HTTP/1.1 200 OK
Content-Type: text/html;charset=UTF-8
Content-Length: 23

<h1>hello response</h1>
```

- 第一行是**响应行**，中间几行是**响应头**，最后是**响应体**。

### 6.1 响应行

响应行写三样东西：**协议、状态码、描述**。

例如 `HTTP/1.1 200 OK`：

- `HTTP/1.1`：协议版本
- `200`：状态码
- `OK`：状态描述

### 6.2 响应头

响应头也是 `名字: 值`，告诉浏览器「我这边的情况」。常用的响应头见第 8 节。

### 6.3 响应体

响应体是最后一部分，存放**要返回给前端的数据**（比如 HTML、JSON）。

---

## 7. 响应状态码

状态码是服务器告诉浏览器「这次请求处理得怎么样」。**先看第一位数字：**

| 状态码 | 意思 | 大白话 |
| --- | --- | --- |
| `1xx` | 响应中（临时状态码） | 请求已经收到，告诉客户端继续请求；如果已经完成就忽略 |
| `2xx` | 成功 | 请求已经被成功接收，处理完成 |
| `3xx` | 重定向 | 去别的地方：浏览器看到 `3xx` 且响应头里有 `Location`，就会再请求那个地址，所以是 2 次请求 |
| `4xx` | 客户端错误 | 责任在客户端：比如请求了不存在的资源、未授权、禁止访问 |
| `5xx` | 服务器错误 | 责任在服务器 |

**最常用的三个：**

- `200`：成功
- `404`：请求的资源不存在
- `500`：服务器内部错误

---

## 8. 常用响应头

| 响应头 | 大白话 |
| --- | --- |
| `Content-Type` | 响应内容的类型 |
| `Content-Length` | 响应内容的长度 |
| `Content-Encoding` | 响应内容的压缩算法，如 `gzip` |
| `Cache-Control` | 客户端如何缓存，`max-age=300` 表示最多缓存 300 秒 |
| `Set-Cookie` | 告诉浏览器在当前页面所在的域设置 Cookie |

---

## 9. 响应数据设置：HttpServletResponse 和 ResponseEntity

服务器返回给浏览器的响应数据，Tomcat 也帮我们封装成了一个对象：`HttpServletResponse`（响应对象）。在 Controller 方法里写上这个参数，Spring 就会传进来。

设置响应数据常见有两种方式：

### 方式一：HttpServletResponse

```java
@RequestMapping("/response")
public void response(HttpServletResponse response) throws IOException {
    // 1. 设置响应状态码
    response.setStatus(401);
    // 2. 设置响应头
    response.setHeader("name", "jiang");
    // 3. 设置响应体
    response.getWriter().write("<h1>hello response</h1>");
}
```

### 方式二：ResponseEntity

```java
@RequestMapping("/response2")
public ResponseEntity<String> response2() {
    return ResponseEntity
            .status(401)
            .header("name", "jiang")
            .body("<h1>hello response</h1>");
}
```

> 注意：响应状态码和响应头如果没有特殊要求，通常不用手动设置，服务器会根据请求处理的逻辑自动设置。

---

## 10. 记忆抓手

- `HTTP` = **说话规矩**：浏览器和服务器都按同一套格式写，才看得懂。
- `请求` = **我问**，`响应` = **你答**：一次请求对应一次响应。
- `无状态` = **不记事**：每次请求-响应都是独立的；缺点是多次请求不能共享数据，优点是快。
- `请求` = **行 + 头 + 体**；`响应` = **行 + 头 + 体**。
- `HttpServletRequest` = **请求的翻译官**：Tomcat 把浏览器的话翻译好，递给 Controller。
- `HttpServletResponse` = **响应的翻译官**：Controller 把结果交给它，它再翻译给浏览器。
- `4xx` = **客户端的问题**，`5xx` = **服务器的问题**。
- `GET` = 数据写在 URL 上；`POST` = 数据装在请求体里。

---

## 11. 自测清单

- ☐ 不看笔记，说出 HTTP 是什么、请求和响应分别是谁发给谁。
- ☐ 说出 HTTP 的三个特点，以及「无状态」的优点和缺点。
- ☐ 说出请求的三部分和响应的三部分，以及请求行、响应行里各有什么。
- ☐ 说出 `Host`、`User-Agent`、`Accept`、`Accept-Encoding`、`Accept-Language`、`Content-Type`、`Content-Length` 分别是什么意思。
- ☐ 说出 GET 和 POST 的区别。
- ☐ 说出 `HttpServletRequest` 是怎么来的，以及 `getMethod()`、`getRequestURL()`、`getRequestURI()`、`getProtocol()`、`getParameter()`、`getHeader()` 分别能拿到什么。
- ☐ 看到状态码第一位数字能说出大概意思，知道 `200`、`404`、`500`。
- ☐ 说出 `Content-Type`、`Content-Length`、`Content-Encoding`、`Cache-Control`、`Set-Cookie` 分别是什么意思。
- ☐ 说出设置响应数据的两种方式。

---

## 🔁 复习记录

| 日期 | 复习方式 | 结果 |
| --- | --- | --- |
| 2026-12-19 | 首次学习 | …… |
|  |  |  |
