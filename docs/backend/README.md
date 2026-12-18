---
title: 后端笔记
order: 1
---

# 后端笔记

后端笔记关注三件事：接口边界是否清楚、请求链路是否可追踪、数据一致性是否有保障。内容按技术章节组织，每个章节下再分具体小节。

## 技术章节

### Java

- [Java 接口](/backend/java/interface.html)
- [Java 反射](/backend/java/reflection.html)
- [Java 集合 01 · 体系结构总图](/backend/java/collections/01-architecture.html)

### Spring

- [Spring IoC 与依赖注入](/backend/spring/ioc.html)
- [Spring AOP](/backend/spring/aop.html)

### Spring Boot

- [REST API 设计：从资源到错误响应](/backend/springboot/api-design.html)
- [Spring Boot 自动配置](/backend/springboot/auto-configuration.html)
- [Spring Boot 启动流程](/backend/springboot/startup.html)

## 记录原则

1. 先定义资源与状态变化，再选择框架和注解。
2. 每个接口都要回答：成功了返回什么、失败了返回什么、重复请求会怎样。
3. 日志和错误信息要能定位问题，但不能泄露敏感数据。

## 继续阅读

- [前端 CSS 布局：Flex 与 Grid](/frontend/css/layout.html)
- [Agent 工具调用：最小闭环](/agent/tool-calling/overview.html)
