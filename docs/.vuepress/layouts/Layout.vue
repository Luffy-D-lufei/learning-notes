<script setup lang="ts">
import { Toc } from '@vuepress/plugin-toc/client'
import DefaultLayout from '@vuepress/theme-default/layouts/Layout.vue'
import { onBeforeUnmount, onMounted } from 'vue'

// 直接引入的 Toc 组件不会读取 tocPlugin() 的默认参数，需要显式传入目录层级。
const tocHeadersOptions = { levels: [2, 3] }

let cleanups: Array<() => void> = []

onMounted(() => {
  // 默认主题的移动端侧边栏按钮是 div[role=button]，只绑定了 click，
  // 且 aria-expanded 永远是 false。这里补上键盘操作与展开状态同步。
  const button = document.querySelector<HTMLElement>('.vp-toggle-sidebar-button')
  const container = document.querySelector<HTMLElement>('.vp-theme-container')

  if (button && container) {
    const syncExpanded = () => {
      button.setAttribute(
        'aria-expanded',
        String(container.classList.contains('sidebar-open')),
      )
    }
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        button.click()
      }
    }
    const observer = new MutationObserver(syncExpanded)

    observer.observe(container, { attributes: true, attributeFilter: ['class'] })
    button.addEventListener('keydown', onKeydown)
    syncExpanded()

    cleanups.push(() => {
      observer.disconnect()
      button.removeEventListener('keydown', onKeydown)
    })
  }
})

onBeforeUnmount(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
})
</script>

<template>
  <DefaultLayout>
    <template #page-content-top>
      <!-- 窄屏：折叠式页内目录，不占用正文宽度 -->
      <details class="vp-toc-inline">
        <summary>本页目录</summary>
        <Toc :headers-options="tocHeadersOptions" />
      </details>

      <!-- 宽屏：右侧固定页内目录 -->
      <aside class="vp-toc-rail" aria-label="本页目录">
        <p class="vp-toc-rail-title">本页目录</p>
        <Toc :headers-options="tocHeadersOptions" />
      </aside>
    </template>
  </DefaultLayout>
</template>
