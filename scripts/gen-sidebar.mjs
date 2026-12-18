#!/usr/bin/env node
/**
 * 扫描 docs 下的 Markdown，生成 docs/.vuepress/sidebar.json。
 *
 * 约定：
 * - docs 下一级目录 = 一个笔记分区（frontend / backend / agent / 以后新增的目录）
 * - 分区里的 .md = 侧边栏条目；README.md / index.md 作为该分区的首项
 * - 子目录 = 可折叠的“技术章节”分组（如 backend/java、backend/spring）
 * - 标题优先取 frontmatter.title，其次第一个一级标题，最后用文件名
 * - frontmatter.order 可以是数字，用于控制同级排序
 *
 * 新增 md 后重新运行 `npm run docs:dev` 或 `npm run docs:build` 即可自动更新侧边栏。
 */
import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docsDir = path.join(projectRoot, 'docs')
const outputFile = path.join(docsDir, '.vuepress', 'sidebar.json')

const IGNORED_DIRS = new Set(['.vuepress', 'public', 'node_modules'])
const SECTION_LABELS = { frontend: '前端', backend: '后端', agent: 'Agent 开发' }
const SECTION_ORDER = { frontend: 1, backend: 2, agent: 3 }
// 二级目录（技术章节）的显示名与排序；未列出的目录走 humanizeDir 自动生成。
const GROUP_LABELS = {
  css: 'CSS',
  javascript: 'JavaScript',
  java: 'Java',
  collections: '集合',
  spring: 'Spring',
  springboot: 'Spring Boot',
  'tool-calling': '工具调用',
  rag: 'RAG',
  mcp: 'MCP',
}
const GROUP_ORDER = {
  css: 1,
  javascript: 2,
  java: 1,
  collections: 1,
  spring: 2,
  springboot: 3,
  'tool-calling': 1,
  rag: 2,
  mcp: 3,
}

function cleanInline(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+#+\s*$/, '')
    .trim()
}

function unquote(value) {
  const text = value.trim()
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    return text.slice(1, -1)
  }
  return text
}

function humanizeDir(name) {
  const cleaned = name.replace(/^\d+[_\-\s]*/, '').replace(/[-_]+/g, ' ').trim() || name
  return cleaned.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

function groupLabel(name) {
  return GROUP_LABELS[name.toLowerCase()] ?? humanizeDir(name)
}

function groupOrder(name) {
  return GROUP_ORDER[name.toLowerCase()] ?? Number.POSITIVE_INFINITY
}

async function fileExists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

/** 读取 frontmatter.title / order 和正文第一个 H1。 */
async function readMeta(filePath) {
  const source = (await readFile(filePath, 'utf8')).replace(/^\uFEFF/, '')
  const lines = source.split(/\r?\n/)

  let title = ''
  let order = Number.POSITIVE_INFINITY
  let index = 0

  if (lines[0]?.trim() === '---') {
    index = 1
    while (index < lines.length && lines[index].trim() !== '---') {
      const match = lines[index].match(/^([A-Za-z0-9_-]+):\s*(.*?)\s*$/)
      if (match) {
        const [, key, rawValue] = match
        if (key === 'title') title = cleanInline(unquote(rawValue))
        if (key === 'order') {
          const parsed = Number(unquote(rawValue))
          if (Number.isFinite(parsed)) order = parsed
        }
      }
      index += 1
    }
    index += 1
  }

  if (!title) {
    let inFence = false
    for (; index < lines.length; index += 1) {
      const line = lines[index]
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence
        continue
      }
      if (inFence) continue
      const match = line.match(/^#\s+(.+?)\s*#*\s*$/)
      if (match) {
        title = cleanInline(match[1])
        break
      }
    }
  }

  return { title, order }
}

/** docs 内相对路径 -> VuePress 路由。README.md / index.md 映射为目录路由。 */
function routeFor(relativeFile) {
  const withoutExt = relativeFile.replace(/\.md$/i, '')
  const pathParts = withoutExt.split('/')
  const fileName = pathParts.pop()
  const dir = pathParts.join('/')
  const routeDir = dir ? `/${dir}/` : '/'

  if (/^(readme|index)$/i.test(fileName)) return routeDir
  return `${routeDir}${fileName}.html`
}

function stripInternal(item) {
  const { order, isIndex, pageCount, ...publicItem } = item
  return publicItem
}

async function collectDirectory(absoluteDir, relativeDir) {
  const entries = await readdir(absoluteDir, { withFileTypes: true })
  const files = []
  const dirs = []

  for (const entry of entries) {
    if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue

    const absolutePath = path.join(absoluteDir, entry.name)
    const relativePath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name

    if (entry.isDirectory()) {
      const child = await collectDirectory(absolutePath, relativePath)
      if (child.files.length === 0 && child.dirs.length === 0) continue

      dirs.push({
        text: groupLabel(entry.name),
        collapsible: true,
        order: groupOrder(entry.name),
        children: [...child.files.map(stripInternal), ...child.dirs.map(stripInternal)],
        pageCount: child.pageCount,
      })
      continue
    }

    if (!entry.isFile() || !/\.md$/i.test(entry.name)) continue

    const meta = await readMeta(absolutePath)
    const baseName = entry.name.replace(/\.md$/i, '')

    files.push({
      text: meta.title || baseName,
      link: routeFor(relativePath),
      order: meta.order,
      isIndex: /^(readme|index)$/i.test(baseName),
      pageCount: 1,
    })
  }

  files.sort((a, b) => {
    if (a.isIndex !== b.isIndex) return a.isIndex ? -1 : 1
    if (a.order !== b.order) return a.order - b.order
    return a.text.localeCompare(b.text, 'zh-CN')
  })

  dirs.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    return a.text.localeCompare(b.text, 'zh-CN')
  })

  return {
    files,
    dirs,
    pageCount: files.length + dirs.reduce((sum, dir) => sum + dir.pageCount, 0),
    indexCount: files.filter((file) => file.isIndex).length,
  }
}

async function buildSidebar() {
  const topLevel = await readdir(docsDir, { withFileTypes: true })

  const sectionDirs = topLevel
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !entry.name.startsWith('.') &&
        !IGNORED_DIRS.has(entry.name),
    )
    .map((entry) => entry.name)

  const sections = []
  const sidebar = {}

  for (const dir of sectionDirs) {
    const absoluteDir = path.join(docsDir, dir)
    const collected = await collectDirectory(absoluteDir, dir)
    if (collected.files.length === 0 && collected.dirs.length === 0) continue

    if (collected.indexCount === 0) {
      console.warn(
        `[gen-sidebar] 提示：docs/${dir}/ 没有 README.md；导航会直接指向第一篇文章，分区介绍页可以稍后补上。`,
      )
    }

    const indexPath = path.join(absoluteDir, 'README.md')
    const indexExists = await fileExists(indexPath)
    const firstFileLink = collected.files[0]?.link ?? collected.dirs[0]?.children?.[0]?.link
    const label =
      SECTION_LABELS[dir] ??
      (indexExists ? (await readMeta(indexPath)).title : '') ??
      humanizeDir(dir)

    const section = {
      dir,
      label: label || humanizeDir(dir),
      link: indexExists ? `/${dir}/` : firstFileLink || `/${dir}/`,
      pageCount: collected.pageCount,
    }

    sections.push({ ...section, order: SECTION_ORDER[dir] ?? Number.POSITIVE_INFINITY })

    const children = [
      ...collected.files.map(stripInternal),
      ...collected.dirs.map(stripInternal),
    ]

    sidebar[`/${dir}/`] = [
      {
        text: section.label,
        collapsible: true,
        children,
      },
    ]
  }

  sections.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    return a.label.localeCompare(b.label, 'zh-CN')
  })

  const manifest = {
    version: 1,
    sections: sections.map(({ order, ...section }) => section),
    sidebar,
  }

  await mkdir(path.dirname(outputFile), { recursive: true })
  await writeFile(outputFile, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

  const total = sections.reduce((sum, section) => sum + section.pageCount, 0)
  console.log(
    `[gen-sidebar] ${sections.length} 个分区，${total} 篇笔记 -> docs/.vuepress/sidebar.json`,
  )
  for (const section of sections) {
    console.log(`[gen-sidebar]   ${section.label}: ${section.pageCount} 篇 (${section.link})`)
  }
}

try {
  await buildSidebar()
} catch (error) {
  console.error('[gen-sidebar] 生成侧边栏失败：', error)
  process.exitCode = 1
}
