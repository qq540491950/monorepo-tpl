<template>
  <div class="min-h-screen flex flex-col">
    <!-- 头部 -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <el-icon class="text-2xl text-primary"><i-ep-setting /></el-icon>
          <span class="text-xl font-bold">Vue Admin</span>
        </div>
        <nav class="flex items-center gap-4">
          <router-link to="/" class="text-gray-600 hover:text-primary">首页</router-link>
          <router-link to="/about" class="text-gray-600 hover:text-primary">关于</router-link>
          <el-dropdown>
            <span class="flex items-center gap-1 cursor-pointer">
              <el-avatar :size="32" icon="i-ep-user" />
              <span>管理员</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人中心</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </nav>
      </div>
    </header>

    <!-- 主内容 -->
    <main class="flex-1">
      <slot></slot>
    </main>

    <!-- 底部 -->
    <footer class="bg-gray-100 border-t border-gray-200 py-4">
      <div class="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
        &copy; 2026 Vue Admin. All rights reserved.
      </div>
    </footer>
  </div>
</template>

<script setup></script>

<style lang="less" scoped></style>
