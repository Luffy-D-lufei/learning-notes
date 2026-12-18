#!/usr/bin/env node
/**
 * 一键提交并推送笔记到 GitHub。
 *
 * 用法：
 *   npm run push                       构建检查后提交并推送
 *   node scripts/push.mjs "提交说明"     自定义提交说明
 *   node scripts/push.mjs --skip-build 跳过本地构建检查
 *   node scripts/push.mjs --dry-run    只查看将要执行的操作
 */
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import process from 'node:process'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(projectRoot)

const knownFlags = new Set(['--help', '-h', '--skip-build', '--dry-run'])
const argv = process.argv.slice(2)
const unknownFlags = argv.filter((arg) => arg.startsWith('-') && !knownFlags.has(arg))
if (unknownFlags.length > 0) {
  console.error(`未知参数：${unknownFlags.join(' ')}`)
  printHelp()
  process.exit(1)
}

if (argv.includes('--help') || argv.includes('-h')) {
  printHelp()
  process.exit(0)
}

const skipBuild = argv.includes('--skip-build')
const dryRun = argv.includes('--dry-run')
const message = argv.filter((arg) => !knownFlags.has(arg)).join(' ').trim() || defaultMessage()

function printHelp() {
  console.log(`用法：
  npm run push                        构建检查通过后，提交所有改动并推送到 main
  node scripts/push.mjs "提交说明"       自定义提交说明
  node scripts/push.mjs --skip-build     跳过本地构建检查
  node scripts/push.mjs --dry-run        只看会执行哪些操作，不实际提交或推送
  node scripts/push.mjs --help           显示这段帮助

Windows 上也可以直接双击项目根目录的 push.cmd。`)
}

function defaultMessage() {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `更新笔记 ${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}

function step(title) {
  console.log(`\n▶ ${title}`)
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.error) {
    console.error(`❌ 无法执行 ${command}：${result.error.message}`)
    return 1
  }
  return result.status ?? 1
}

function capture(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || '').trim() || `命令执行失败：${command} ${args.join(' ')}`)
  }
  return result.stdout.trim()
}

function runNpm(args) {
  const isWindows = process.platform === 'win32'
  return run(isWindows ? 'npm.cmd' : 'npm', args, isWindows ? { shell: true } : {})
}

function repoUrls(remoteUrl) {
  let webUrl = remoteUrl.trim()
  webUrl = webUrl.replace(/^git@github\.com:/i, 'https://github.com/')
  webUrl = webUrl.replace(/\.git$/i, '')
  const match = webUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+?)\/?$/i)
  if (!match) return { repoUrl: webUrl }

  const owner = match[1]
  const repo = match[2]
  const pagesUrl = repo.toLowerCase() === `${owner}.github.io`.toLowerCase()
    ? `https://${owner.toLowerCase()}.github.io/`
    : `https://${owner.toLowerCase()}.github.io/${repo}/`

  return {
    repoUrl: webUrl,
    actionsUrl: `${webUrl}/actions`,
    pagesUrl,
  }
}

try {
  capture('git', ['rev-parse', '--git-dir'])
} catch {
  console.error('❌ 当前目录不是 Git 仓库，无法推送。')
  process.exit(1)
}

let branch
let remoteUrl
let status
try {
  branch = capture('git', ['branch', '--show-current'])
  remoteUrl = capture('git', ['remote', 'get-url', 'origin'])
  status = capture('git', ['status', '--porcelain'])
} catch (error) {
  console.error(`❌ 读取 Git 信息失败：${error.message}`)
  process.exit(1)
}

if (!branch) {
  console.error('❌ 当前不在任何分支上，请先切回 main 分支。')
  process.exit(1)
}
if (branch !== 'main') {
  console.error(`❌ 当前分支是 ${branch}，这个脚本只会推送 main 分支。请先切回 main。`)
  process.exit(1)
}

const hasChanges = status.length > 0
console.log(`项目目录：${projectRoot}`)
console.log(`分支：${branch}`)
console.log(`提交说明：${message}`)
console.log(hasChanges ? `待提交的改动：\n${status}` : '工作区：没有新的改动')

if (dryRun) {
  console.log('\n（dry-run）不会真正执行构建、提交或推送。')
  process.exit(0)
}

if (hasChanges && !skipBuild) {
  step('本地构建检查：npm run docs:build')
  if (runNpm(['run', 'docs:build']) !== 0) {
    console.error('\n❌ 本地构建失败，已停止，不会提交或推送。修好后再运行一次。')
    process.exit(1)
  }
}

if (hasChanges) {
  step('提交到本地仓库')
  if (run('git', ['add', '-A']) !== 0) {
    console.error('\n❌ git add 失败，已停止。')
    process.exit(1)
  }
  if (run('git', ['commit', '-m', message]) !== 0) {
    console.error('\n❌ git commit 失败，已停止。')
    process.exit(1)
  }
} else {
  console.log('\n没有需要提交的改动，直接检查是否有待推送的提交。')
}

step('推送到 origin/main')
if (run('git', ['push', 'origin', 'main']) !== 0) {
  console.error('\n❌ 推送失败。')
  console.error('如果提示网络或代理错误，请检查网络与 Git 代理设置；如果提示远端有新提交，先执行 git pull。')
  process.exit(1)
}

const urls = repoUrls(remoteUrl)
let shortSha = ''
try {
  shortSha = capture('git', ['rev-parse', '--short', 'HEAD'])
} catch {
  // 只是用于展示，失败不影响推送结果。
}

console.log('\n✅ 推送完成')
if (hasChanges && shortSha) console.log(`最新提交：${shortSha}`)
if (urls.repoUrl) console.log(`仓库：${urls.repoUrl}`)
if (urls.actionsUrl) console.log(`Actions：${urls.actionsUrl}`)
if (urls.pagesUrl) console.log(`站点（等 Actions 跑完后）：${urls.pagesUrl}`)
