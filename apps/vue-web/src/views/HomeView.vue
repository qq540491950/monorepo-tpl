<script setup>
import { useCounterStore } from '@/stores/counter'
import { useUserStore } from '@/stores/user'
import { useLoading } from '@/composables/useLoading'

// 导入共享 UI 样式包（示例：展示 monorepo 包引用）
import '@frontend/ui'

const counterStore = useCounterStore()
const userStore = useUserStore()
const { loading, withLoading } = useLoading()

// 示例：API 调用（展示 axios + request 封装）
async function fetchUsers() {
  await withLoading(async () => {
    // 实际调用时需要后端 API 支持
    // const users = await getUserList({ page: 1, size: 10 })
    console.log('API 调用示例 - getUserList 已就绪')
  })
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-12">
    <div class="max-w-4xl mx-auto px-4">
      <!-- 标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Vue Web 应用</h1>
        <p class="text-gray-600">基于 Vue 3 + Vite + Element Plus + UnoCSS</p>
      </div>

      <!-- 功能展示卡片 -->
      <el-card class="mb-6">
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><i-ep-house /></el-icon>
            <span>Pinia 状态管理示例</span>
          </div>
        </template>
        <div class="flex items-center gap-4">
          <el-button @click="counterStore.increment">增加计数</el-button>
          <span class="text-lg">计数: {{ counterStore.count }}</span>
          <span class="text-gray-500">双倍: {{ counterStore.doubleCount }}</span>
        </div>
      </el-card>

      <!-- Element Plus 组件展示 -->
      <el-card class="mb-6">
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><i-ep-setting /></el-icon>
            <span>Element Plus 组件</span>
          </div>
        </template>
        <div class="flex flex-wrap gap-4">
          <el-button type="primary">主要按钮</el-button>
          <el-button type="success">成功按钮</el-button>
          <el-button type="warning">警告按钮</el-button>
          <el-button type="danger">危险按钮</el-button>
        </div>
      </el-card>

      <!-- UnoCSS 展示 -->
      <el-card class="mb-6">
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><i-ep-picture /></el-icon>
            <span>UnoCSS 原子化 CSS</span>
          </div>
        </template>
        <div class="grid grid-cols-3 gap-4">
          <div class="p-4 bg-blue-500 text-white rounded text-center">蓝色</div>
          <div class="p-4 bg-green-500 text-white rounded text-center">绿色</div>
          <div class="p-4 bg-purple-500 text-white rounded text-center">紫色</div>
        </div>
      </el-card>

      <!-- 用户状态管理示例 -->
      <el-card>
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><i-ep-user-filled /></el-icon>
            <span>User Store + API + Loading</span>
          </div>
        </template>
        <div class="space-y-4">
          <div class="flex items-center gap-4">
            <span>登录状态: {{ userStore.isLoggedIn ? '已登录' : '未登录' }}</span>
            <el-button
              v-if="!userStore.isLoggedIn"
              type="primary"
              size="small"
              @click="userStore.setToken('demo-token')"
            >
              模拟登录
            </el-button>
            <el-button v-else type="danger" size="small" @click="userStore.logout">
              退出登录
            </el-button>
          </div>
          <div class="flex items-center gap-4">
            <el-button :loading="loading" @click="fetchUsers">测试 API 调用</el-button>
            <span class="text-gray-500 text-sm">（需后端支持）</span>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style lang="less" scoped></style>
