import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { site } from '@/lib/content'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '主页' },
  },
  {
    path: '/games',
    name: 'games',
    component: () => import('@/views/GamesView.vue'),
    meta: { title: '全部游戏' },
  },
  {
    path: '/game/:slug',
    name: 'game-detail',
    component: () => import('@/views/GameDetailView.vue'),
    meta: { title: '游戏详情' },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/views/AboutView.vue'),
    meta: { title: '关于' },
  },
  {
    path: '/editor',
    name: 'editor',
    component: () => import('@/views/EditorView.vue'),
    meta: { title: '游戏编辑器' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // 仅 query 变化（例如编辑器里切换模式）时不重置滚动位置
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const base = `${site.name} ${site.nameCn}`
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} · ${base}` : base
})

export default router
