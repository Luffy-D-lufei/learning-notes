import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { viteBundler } from '@vuepress/bundler-vite'
import { searchPlugin } from '@vuepress/plugin-search'
import { tocPlugin } from '@vuepress/plugin-toc'
import { defaultTheme } from '@vuepress/theme-default'
import type { NavbarOptions, SidebarArrayOptions } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress/cli'

type Section = {
  dir: string
  label: string
  link: string
  pageCount: number
}

type SidebarManifest = {
  version: number
  sections: Section[]
  sidebar: Record<string, SidebarArrayOptions>
}

const manifest = JSON.parse(
  readFileSync(fileURLToPath(new URL('./sidebar.json', import.meta.url)), 'utf8'),
) as SidebarManifest

// 本地开发固定为根路径；以后部署到 GitHub Pages 子路径时，可用 BASE_PATH=/仓库名/ 覆盖。
const rawBase = process.env.BASE_PATH || '/'
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

const navbar: NavbarOptions = [
  { text: '首页', link: '/' },
  ...manifest.sections.map((section) => ({
    text: section.label,
    link: section.link,
  })),
]

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f172a"/><path d="M16 19h13c3.5 0 5.5 2.2 5.5 5.2V47c0-2.3-2-4-5-4H16V19Zm32 0H35c-3.5 0-5.5 2.2-5.5 5.2V47c0-2.3 2-4 5-4H48V19Z" fill="#5eead4"/><path d="M32 24.2V43" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/></svg>`

export default defineUserConfig({
  lang: 'zh-CN',
  title: '基础笔记',
  description: '前端、后端与 Agent 开发学习笔记',
  base,
  // 图片按约定放在 docs/public/images，由 VuePress 原样复制到站点根路径。
  public: fileURLToPath(new URL('../public', import.meta.url)),
  head: [
    ['meta', { name: 'color-scheme', content: 'light dark' }],
    ['meta', { name: 'theme-color', content: '#f8fafc', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#0b1120', media: '(prefers-color-scheme: dark)' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `data:image/svg+xml,${encodeURIComponent(favicon)}` }],
    ['link', { rel: 'alternate icon', href: `${base}favicon.ico`, sizes: 'any' }],
  ],
  bundler: viteBundler(),
  theme: defaultTheme({
    colorMode: 'auto',
    colorModeSwitch: true,
    navbar,
    sidebar: manifest.sidebar,
    // 侧边栏只显示文章；页内 h2/h3 由右侧 TOC（窄屏为折叠目录）负责，避免两处重复。
    sidebarDepth: 0,
    editLink: false,
    lastUpdated: false,
    contributors: false,
    notFound: ['页面不存在。', '这篇笔记可能还没写，或者链接已经失效。'],
    backToHome: '返回首页',
    toggleColorMode: '切换深浅色模式',
    toggleSidebar: '切换侧边栏',
    prev: '上一篇',
    next: '下一篇',
    locales: {
      '/': {
        selectLanguageName: '简体中文',
        selectLanguageText: '选择语言',
        selectLanguageAriaLabel: '选择语言',
      },
    },
    themePlugins: {
      // 默认主题已内置 PrismJS 高亮与复制按钮；这里让移动端也能使用复制按钮。
      copyCode: { showInMobile: true },
      // 浅色与深色各用一套低饱和代码配色，避免代码块在深色模式下仍然发白。
      prismjs: {
        themes: { light: 'one-light', dark: 'one-dark' },
      },
      // 笔记不展示 git 提交信息；保留主题内置的 git 插件开关，
      // 否则 VuePress 会把仍被默认主题引用的 git client 模块留给 Node 直接加载而报 CSS 导入错误。
      git: { createdTime: false, updatedTime: false },
    },
  }),
  plugins: [
    searchPlugin({
      locales: { '/': { placeholder: '搜索笔记' } },
      maxSuggestions: 10,
      hotKeys: ['s', '/'],
    }),
    // Node 20 可用的默认主题版本没有内置页内目录，这里用官方 TOC 插件自动生成。
    tocPlugin({
      headersOptions: { levels: [2, 3] },
    }),
  ],
})
