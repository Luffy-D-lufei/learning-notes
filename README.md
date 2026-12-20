# 基础笔记

一个用 **VuePress 2 + @vuepress/theme-default** 搭建的本地 Markdown 笔记站，内容方向是前端、后端与 Agent 开发。

- 改/新增 `docs/` 下的 `.md` 即可更新页面；侧边栏按“分区 → 技术章节 → 小节”自动分组，不需要改配置。
- 支持首页、顶部导航、左侧分区、右侧页内目录（窄屏为折叠目录）、全文搜索、深浅色模式、代码高亮与复制。
- 默认主题之上只加了一层克制的自定义 SCSS 和少量布局/无障碍补丁，没有引入重型主题。
- 图片放在 `docs/public/images/`，Markdown 里用 `/images/文件名` 引用。

## 环境要求

| 项目 | 版本 |
| --- | --- |
| Node.js | **20.19.x**（本仓库 `.nvmrc` 为 `20.19.5`） |
| npm | 10.x（随 Node 20.19.5 附带） |
| 站点框架 | `vuepress@2.0.0-rc.28` + `@vuepress/theme-default@2.0.0-rc.128` |

> 为什么不是最新版 VuePress？`vuepress@2.0.0-rc.29` 起的核心包要求 Node `>=22.18`，而本项目固定使用 Node 20。因此选用仍支持 Node 20 的 `rc.28` 配套生态版本；`vue-router` 也通过 `overrides` 固定为 `5.0.4`，避免传递依赖要求 Node 22。以后如果升级到 Node 22，可以再统一升级这些包。

## 本地启动

```powershell
npm install
npm run docs:dev
```

打开终端提示的地址：<http://127.0.0.1:8080/>。

`npm run docs:dev` 会先执行 `scripts/gen-sidebar.mjs` 扫描 `docs/` 生成侧边栏数据，再启动 VuePress 开发服务器；修改已有 Markdown 时页面会热更新。

## 构建与预览

```powershell
npm run docs:build
npm run docs:preview
```

- 构建产物：`docs/.vuepress/dist/`
- 预览地址：<http://127.0.0.1:4174/>（可用 `PORT` 环境变量修改端口）
- `docs:preview` 使用的是零依赖的 `scripts/preview.mjs` 静态服务器；它和 `docs:dev` 默认端口不同，可以同时运行。没有使用 4173，是为了避开其他本地预览进程常占用的默认端口。

## 以后只改 Markdown

### 1. 修改已有文章

直接编辑 `docs/` 下对应的 `.md`，保存后刷新浏览器即可（`docs:dev` 运行中会热更新）。

### 2. 新增一篇文章

文章放在对应的**技术章节目录**里。例如给后端的 Java 章节新增一篇“泛型”：

```text
docs/
└─ backend/
   ├─ README.md
   ├─ java/
   │  ├─ 01-interface.md
   │  ├─ 02-reflection.md
   │  └─ 03-generics.md      ← 新建
   └─ springboot/
      └─ 01-web-quickstart.md
```

然后：

- 正在运行 `npm run docs:dev`：停止后重新运行 `npm run docs:dev`（启动前的扫描脚本会重新生成侧边栏）。
- 或者直接运行 `npm run docs:build`（同样会先扫描）。
- 不需要改 `config.ts`，也不要手改 `docs/.vuepress/sidebar.json`（它是生成文件）。
- 侧边栏会自动显示为 `后端 → Java → 泛型` 这样的层级，不会把文章平铺在“后端”下面。
- 想快一点的话，可以直接复制 [templates/note-template.md](templates/note-template.md) 作为新文章的起点，改好标题和 `order`。

文章标题按以下优先级取：`frontmatter.title` → 正文第一个 `# 一级标题` → 文件名。可用 `order` 控制同级排序（数字越小越靠前，`README.md` 永远在分区第一项）：

```md
---
title: HTTP 缓存：从强缓存到协商缓存
order: 3
---

# HTTP 缓存：从强缓存到协商缓存

正文……
```

标题会自动生成锚点（中文标题同样可用），`##` 和 `###` 会出现在本页目录里。

### 3. 新增一个技术章节

在分区目录下新建一个子目录，并放入至少一篇 `.md`，就会生成一个可折叠的技术章节。例如新增 Redis 章节：

```text
docs/
└─ backend/
   └─ redis/
      ├─ cache.md
      └─ persistence.md
```

重启 `docs:dev` 或重新构建后，侧边栏会显示 `后端 → Redis → ...`。目录名默认会转成首字母大写的显示名（如 `redis` → Redis）；如果要显示成 `Spring Boot`、`CSS`、`工具调用` 这类特殊写法，在 `scripts/gen-sidebar.mjs` 的 `GROUP_LABELS` 加一行即可，章节顺序可在 `GROUP_ORDER` 里调整（可选）。

### 4. 新增一个分区

在 `docs/` 下新建一个目录并放入 `README.md` 和文章即可，例如：

```text
docs/
└─ devops/
   ├─ README.md
   └─ docker/
      └─ basics.md
```

顶部导航和左侧侧边栏会自动出现「DevOps」相关入口，标签取自该分区 `README.md` 的标题。重启 `docs:dev` 或重新构建后生效。如果希望分区导航使用短标签（如 `frontend` → “前端”），在 `scripts/gen-sidebar.mjs` 的 `SECTION_LABELS` 里加一行即可，这一步是可选的。

### 5. 放图片

1. 把图片放进 `docs/public/images/`（例如 `docs/public/images/http-cache.svg`）。
2. Markdown 中使用绝对路径：

```md
![强缓存与协商缓存流程](/images/http-cache.svg)
```

如果知道图片的原始尺寸，更推荐写成下面这样（示例文章里的配图都是这种写法），浏览器会提前预留空间，避免图片加载时正文跳动、锚点偏移：

```html
<img src="/images/http-cache.svg" alt="强缓存与协商缓存流程" width="960" height="400" />
```

VuePress 会把 `docs/public/` 里的文件按原路径复制到站点根目录，所以本地地址是 `/images/...`，不会 404。

### 6. 不要改的生成物

- `docs/.vuepress/sidebar.json`：由 `scripts/gen-sidebar.mjs` 自动生成。
- `docs/.vuepress/.cache/`、`.temp/`、`dist/`：VuePress 的缓存与构建产物。

## 改完后推送到 GitHub

在项目根目录运行：

```powershell
npm run push
```

脚本会先执行 `npm run docs:build` 检查站点能否构建，然后把当前改动提交并推送到 `main`，GitHub Actions 随后会自动构建并部署。Windows 上也可以直接双击项目根目录的 `push.cmd`。

- 自定义提交说明：`node scripts/push.mjs "更新 Java 集合笔记"`
- 跳过本地构建检查：`node scripts/push.mjs --skip-build`
- 只看脚本会做什么，不实际提交或推送：`node scripts/push.mjs --dry-run`

> 在 PowerShell 里用 `npm run push -- --dry-run` 时，`--` 后面的参数可能被 npm 自己处理；带参数时请直接用上面的 `node scripts/push.mjs ...` 写法。

## 目录结构

```text
.
├─ docs/
│  ├─ .vuepress/
│  │  ├─ client.ts              # 注册自定义 Layout 与搜索框无障碍标签
│  │  ├─ config.ts              # 站点、主题、搜索/TOC 插件、公共目录配置
│  │  ├─ layouts/Layout.vue     # 在默认 Layout 上增加自动 TOC、移动端目录与按钮无障碍补丁
│  │  ├─ styles/index.scss      # 语义色令牌、排版、首页、TOC、移动端触控样式
│  │  └─ sidebar.json           # 生成文件：分区与侧边栏数据
│  ├─ public/
│  │  ├─ favicon.ico
│  │  └─ images/                # 文章图片（绝对路径 /images/xxx 引用）
│  ├─ frontend/
│  │  ├─ README.md
│  │  └─ css/01-layout.md
│  ├─ backend/
│  │  ├─ README.md
│  │  ├─ java/{01-interface.md, 02-reflection.md, collections/01-architecture.md}
│  │  └─ springboot/{01-web-quickstart.md, 02-http.md, 03-architecture.md, 04-configuration.md, 05-bean-management.md}
│  ├─ agent/
│  │  ├─ README.md
│  │  └─ tool-calling/01-overview.md
│  └─ README.md                 # 站点首页
├─ scripts/
│  ├─ gen-sidebar.mjs           # 扫描 docs 生成 sidebar.json 与分区导航数据
│  ├─ preview.mjs               # 零依赖预览 docs/.vuepress/dist
│  └─ push.mjs                  # 一键构建、提交并推送到 GitHub
├─ templates/
│  └─ note-template.md          # 新笔记模板
├─ .github/workflows/deploy.yml # GitHub Actions：推送后自动构建并部署 GitHub Pages
├─ .nvmrc                       # 20.19.5
├─ package.json
├─ push.cmd                     # Windows 双击推送入口
└─ README.md
```

## 配置与插件

- **主题**：`@vuepress/theme-default@2.0.0-rc.128`，已内置 PrismJS 代码高亮、复制代码、返回顶部等能力，无需额外安装重型插件。
- **搜索**：`@vuepress/plugin-search@2.0.0-rc.128`，支持 `S` 或 `/` 聚焦搜索框，结果来自所有页面的标题和 `h2`/`h3`。
- **页内目录**：`@vuepress/plugin-toc@2.0.0-rc.128`。因为 Node 20 可用的默认主题版本没有内置右侧目录，所以用官方 TOC 插件在 `Layout.vue` 里自动挂载，不需要在每篇 Markdown 里手写组件。
- **基路径**：本地固定为 `/`；`config.ts` 支持可选的 `BASE_PATH` 环境变量，仅在未来部署到 GitHub Pages 子路径时使用。
- **公共目录**：`config.ts` 的 `public` 指向 `docs/public`，所以图片可以直接放在 `docs/public/images/`。

## 设计说明

- **方向**：克制的编辑式文档站。近白纸面 + 墨色正文 + 单一青绿强调色；深色模式使用同一套语义变量独立配色。
- **首页**：左对齐的紧凑 hero + 文档索引表，没有紫色渐变、没有三张卡片网格、没有装饰性大图和阴影。
- **排版**：系统中文字体栈（不请求外部字体），正文行高 1.8，正文最大宽度 760px，表格、引用、代码块都有稳定样式。
- **导语高亮**：每篇文章 H1 下的第一段作为一句话导语，使用浅强调色底 + 左侧 3px 色条高亮；深浅色共用语义令牌。
- **响应式**：桌面端左侧分区 + 正文 + 右侧固定 TOC；宽度不足 1280px 时右侧 TOC 自动变为正文顶部的折叠目录；手机端侧边栏从左侧滑出，遮罩点击关闭。
- **深色模式**：跟随系统，也可手动切换并记住选择；浅色/深色 token 独立定义，代码使用 `one-light` / `one-dark` 双主题。
- **动效**：不添加额外动画；只保留主题原有的颜色/位移过渡，并在 `prefers-reduced-motion: reduce` 下全部压缩到 0.01ms、关闭平滑滚动。
- **无障碍**：统一的 `:focus-visible` 焦点环、图片 alt、44px 移动端触控目标、侧边栏按钮键盘操作与 `aria-expanded` 同步、搜索框补 `aria-label`、TOC 当前项高亮。

> 本次设计 Skill 使用情况见最终交付报告：当前环境没有安装 `frontend-design`、Taste Skill 与 `ui-skills`，因此按这些 Skill 的核心原则手动逐项执行；实际加载的 `ui-ux-pro-max` 只用于设计方向与评审清单参考。`vuepress-plume-config` 未使用，因为坚持默认主题而不是切换到 plume 主题。

## 部署到 GitHub Pages

仓库推送到 `main` 后，`.github/workflows/deploy.yml` 会自动构建并部署站点。

1. 在 GitHub 新建一个空仓库（例如 `notes`），把**本项目根目录**推送到 `main` 分支（`node_modules/`、`.tmp*`、`docs/.vuepress/.cache|.temp|dist` 已被 `.gitignore` 忽略）。
2. 打开仓库 **Settings → Pages**，把 **Build and deployment → Source** 选为 **GitHub Actions**。
3. 推送代码（或手动运行 `workflow_dispatch`）。工作流会执行 `npm ci` → `npm run docs:build`（自动传入 Pages 的 `BASE_PATH`）→ 上传 `docs/.vuepress/dist` → 部署。
4. 等 Actions 运行完成后，在仓库 Pages 设置或 Actions 的部署步骤里查看公开地址。

- 项目页地址形如 `https://<用户名>.github.io/<仓库名>/`：工作流会把 `BASE_PATH` 设为 `/<仓库名>/`，`config.ts` 会自动规范化并补上末尾的 `/`。
- 用户页仓库 `<用户名>.github.io`：`BASE_PATH` 为 `/`，无需修改配置。
- 不用 GitHub Actions 时也可以手动构建后上传 `docs/.vuepress/dist`：

```powershell
$env:BASE_PATH = '/你的仓库名/'
npm run docs:build
```

```bash
BASE_PATH=/你的仓库名/ npm run docs:build
```

> 本地开发不需要设置 `BASE_PATH`，默认就是 `/`。
