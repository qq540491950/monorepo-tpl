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
  <div class="min-h-screen bg-gray-100 py-12">
    <div class="max-w-6xl mx-auto px-4">
      <!-- 标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Vue Admin 管理后台</h1>
        <p class="text-gray-600">基于 Vue 3 + Vite + Element Plus + UnoCSS</p>
      </div>

      <!-- 统计卡片 -->
      <div class="grid grid-cols-4 gap-4 mb-6">
        <el-card shadow="hover">
          <div class="text-center">
            <div class="text-3xl font-bold text-blue-500">1,234</div>
            <div class="text-gray-500 mt-2">用户总数</div>
          </div>
        </el-card>
        <el-card shadow="hover">
          <div class="text-center">
            <div class="text-3xl font-bold text-green-500">567</div>
            <div class="text-gray-500 mt-2">今日访问</div>
          </div>
        </el-card>
        <el-card shadow="hover">
          <div class="text-center">
            <div class="text-3xl font-bold text-orange-500">89</div>
            <div class="text-gray-500 mt-2">待处理任务</div>
          </div>
        </el-card>
        <el-card shadow="hover">
          <div class="text-center">
            <div class="text-3xl font-bold text-purple-500">{{ counterStore.count }}</div>
            <div class="text-gray-500 mt-2">测试计数</div>
          </div>
        </el-card>
      </div>

      <!-- 功能展示 -->
      <div class="grid grid-cols-2 gap-6">
        <el-card>
          <template #header>
            <div class="flex items-center gap-2">
              <el-icon><i-ep-setting /></el-icon>
              <span>Pinia 状态管理</span>
            </div>
          </template>
          <div class="flex items-center gap-4">
            <el-button type="primary" @click="counterStore.increment"> 增加计数 </el-button>
            <span class="text-lg">计数: {{ counterStore.count }}</span>
            <span class="text-gray-500">双倍: {{ counterStore.doubleCount }}</span>
          </div>
        </el-card>

        <el-card>
          <template #header>
            <div class="flex items-center gap-2">
              <el-icon><i-ep-menu /></el-icon>
              <span>Element Plus 组件</span>
            </div>
          </template>
          <div class="flex flex-wrap gap-2">
            <el-button type="primary">主要按钮</el-button>
            <el-button type="success">成功按钮</el-button>
            <el-button type="warning">警告按钮</el-button>
            <el-button type="danger">危险按钮</el-button>
            <el-button type="info">信息按钮</el-button>
          </div>
        </el-card>

        <el-card>
          <template #header>
            <div class="flex items-center gap-2">
              <el-icon><i-ep-picture /></el-icon>
              <span>UnoCSS 原子化 CSS</span>
            </div>
          </template>
          <div class="grid grid-cols-3 gap-2">
            <div class="p-3 bg-blue-500 text-white rounded text-center">蓝色</div>
            <div class="p-3 bg-green-500 text-white rounded text-center">绿色</div>
            <div class="p-3 bg-purple-500 text-white rounded text-center">紫色</div>
          </div>
        </el-card>

        <el-card>
          <template #header>
            <div class="flex items-center gap-2">
              <el-icon><i-ep-user /></el-icon>
              <span>图标自动导入</span>
            </div>
          </template>
          <div class="flex gap-4 text-2xl">
            <el-icon><i-ep-house /></el-icon>
            <el-icon><i-ep-user /></el-icon>
            <el-icon><i-ep-setting /></el-icon>
            <el-icon><i-ep-document /></el-icon>
            <el-icon><i-ep-message /></el-icon>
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
  </div>
</template>

<style lang="less" scoped></style>
