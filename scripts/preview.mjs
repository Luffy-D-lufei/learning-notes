#!/usr/bin/env node
/**
 * 零依赖预览构建产物：node scripts/preview.mjs
 * 默认地址 http://127.0.0.1:4174，可通过 PORT 环境变量修改端口。
 * （4173 常被其他本地预览占用，这里避开常见默认端口。）
 */
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(projectRoot, 'docs', '.vuepress', 'dist')
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 4174)

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0])
  const relative = path.posix.normalize(decoded).replace(/^\/+/, '')
  if (relative.startsWith('..')) return null

  const candidates = []
  if (!relative) {
    candidates.push('index.html')
  } else if (decoded.endsWith('/')) {
    candidates.push(path.posix.join(relative, 'index.html'))
  } else {
    candidates.push(relative)
    candidates.push(`${relative}.html`)
    candidates.push(path.posix.join(relative, 'index.html'))
  }

  for (const candidate of candidates) {
    const absolute = path.join(distDir, candidate)
    if (!absolute.startsWith(distDir)) continue
    try {
      const info = await stat(absolute)
      if (info.isFile()) return absolute
    } catch {
      // 尝试下一个候选路径
    }
  }
  return null
}

if (!(await stat(distDir).catch(() => null))) {
  console.error('[preview] 找不到 docs/.vuepress/dist，请先运行 npm run docs:build')
  process.exit(1)
}

const server = createServer(async (request, response) => {
  try {
    const urlPath = request.url || '/'
    const file = await resolveFile(urlPath)

    if (file) {
      response.writeHead(200, {
        'Content-Type': MIME_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      })
      createReadStream(file).pipe(response)
      return
    }

    const notFoundPage = path.join(distDir, '404.html')
    const has404 = await stat(notFoundPage).then(() => true).catch(() => false)
    response.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    })
    if (has404) {
      createReadStream(notFoundPage).pipe(response)
    } else {
      response.end('404 Not Found')
    }
  } catch (error) {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end(`500 Internal Server Error\n${error instanceof Error ? error.message : error}`)
  }
})

server.listen(port, host, () => {
  console.log(`[preview] 静态预览已启动：http://${host}:${port}/`)
  console.log('[preview] 按 Ctrl+C 停止')
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0))
  })
}
