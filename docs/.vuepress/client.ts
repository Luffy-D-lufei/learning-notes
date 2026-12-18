import { defineClientConfig } from 'vuepress/client'
import { nextTick, onMounted } from 'vue'
import Layout from './layouts/Layout.vue'

// 在默认主题的 Layout 上包一层，只增加自动生成的本页目录（TOC）。
export default defineClientConfig({
  layouts: {
    Layout,
  },
  setup() {
    onMounted(async () => {
      await nextTick()
      // 默认搜索框只有 placeholder，没有显式标签；补一个稳定的可访问名称。
      const searchInput = document.querySelector<HTMLInputElement>('.search-box input')
      if (searchInput && !searchInput.getAttribute('aria-label')) {
        searchInput.setAttribute('aria-label', '搜索笔记')
      }
    })
  },
})
