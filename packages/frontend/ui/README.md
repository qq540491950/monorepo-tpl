# @frontend/ui

Element Plus 统一主题样式包，通过 CSS 变量覆盖默认样式。

---

## 目录

- [特性](#特性)
- [安装使用](#安装使用)
- [目录结构](#目录结构)
- [主题定制](#主题定制)
- [工作原理](#工作原理)
- [常见问题](#常见问题)

---

## 特性

- 🎨 **统一主题**：所有前端项目共享同一套主题样式
- 🚀 **高性能**：CSS 变量覆盖，无需重新编译
- 🔧 **易维护**：一处修改，全局生效
- 📦 **零依赖**：只包含 SCSS 文件

---

## 安装使用

### 1. 项目安装 element-plus

```bash
npm install element-plus @element-plus/icons-vue
```

### 2. 在 main.js 中引入

```js
import { createApp } from 'vue'
import App from './App.vue'

// Element Plus
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'

// 统一主题样式覆盖（必须在 Element Plus 样式之后引入）
import '@frontend/ui'

const app = createApp(App)
app.use(ElementPlus, { locale: zhCn })
app.mount('#app')
```

### 3. 使用图标

```vue
<script setup>
import { Edit, Delete, Search } from '@element-plus/icons-vue'
</script>

<template>
  <el-button :icon="Edit">编辑</el-button>
  <el-button type="danger" :icon="Delete">删除</el-button>
  <el-button type="primary" :icon="Search">搜索</el-button>
</template>
```

---

## 目录结构

```
packages/frontend/ui/
├── package.json           # NPM 包定义
├── README.md              # 本文档
└── styles/
    ├── index.scss         # 样式入口（引入所有样式）
    ├── _variables.scss    # CSS 变量覆盖
    └── theme.scss         # 自定义样式
```

### 文件说明

| 文件              | 说明                               |
| ----------------- | ---------------------------------- |
| `index.scss`      | 样式入口，引入所有其他样式文件     |
| `_variables.scss` | CSS 变量覆盖，定义主题颜色、字体等 |
| `theme.scss`      | 自定义样式，覆盖组件样式           |

---

## 主题定制

### CSS 变量

修改 `_variables.scss` 统一调整所有项目的主题：

```scss
// _variables.scss
:root {
  // 主题色
  --el-color-primary: #409eff;
  --el-color-success: #67c23a;
  --el-color-warning: #e6a23c;
  --el-color-danger: #f56c6c;
  --el-color-error: #f56c6c;
  --el-color-info: #909399;

  // 字体
  --el-font-size-base: 14px;
  --el-font-size-small: 12px;
  --el-font-size-large: 16px;

  // 圆角
  --el-border-radius-base: 4px;
  --el-border-radius-small: 2px;
  --el-border-radius-large: 8px;

  // 阴影
  --el-box-shadow-base: 0 2px 4px rgba(0, 0, 0, 0.12);
}
```

### 组件样式覆盖

在 `theme.scss` 中覆盖组件样式：

```scss
// theme.scss

// 按钮样式
.el-button {
  font-weight: 500;
}

// 输入框样式
.el-input__wrapper {
  border-radius: 8px;
}

// 表格样式
.el-table {
  .el-table__header th {
    background-color: #f5f7fa;
  }
}
```

### 添加新样式文件

1. 在 `styles/` 目录创建新文件
2. 在 `index.scss` 中引入：

```scss
// index.scss
@use 'variables';
@use 'theme';
@use 'new-styles'; // 新增
```

---

## 工作原理

### CSS 变量覆盖

Element Plus 使用 CSS 变量定义主题，通过覆盖变量实现主题定制：

```scss
// Element Plus 默认
:root {
  --el-color-primary: #409eff;
}

// 我们的覆盖
:root {
  --el-color-primary: #1890ff; // 自定义主题色
}
```

### 加载顺序

```
1. Element Plus 默认样式
   ↓
2. @frontend/ui 样式覆盖
   ↓
3. 项目自定义样式（如有）
```

### 开发时

- 通过 Vite 路径别名直接引用源文件
- 修改样式实时生效（HMR）

### 打包时

- 样式被编译并打包到项目中
- 不会额外增加依赖

---

## 常见问题

### 需要使用 Vite 吗？

**不需要**。`@frontend/ui` 只是 SCSS 样式文件：

- 通过路径别名 `@frontend/ui` 引入
- 由各项目的 Vite 编译处理
- 无需独立构建

### 打包会增加依赖空间吗？

**不会**：

- 样式会被编译进项目 CSS
- 不会打包 node_modules
- 没有运行时依赖

### 样式修改会实时生效吗？

**会**。通过 Vite HMR：

- 修改 `_variables.scss` 立即反映
- 无需重启开发服务器

### 如何查看所有可用变量？

参考 Element Plus 官方文档：

- [CSS 变量](https://element-plus.org/zh-CN/guide/theming.html)
- [主题定制](https://element-plus.org/zh-CN/guide/css-variables.html)

---

## 依赖说明

| 依赖           | 类型           | 说明           |
| -------------- | -------------- | -------------- |
| `element-plus` | peerDependency | UI 组件库      |
| `sass`         | 开发依赖       | 根目录统一管理 |

---

## 相关文档

- [主项目 README](../../../README.md)
- [AI 上下文指南](../../../AGENTS.md)
- [Vue Web 文档](../../../apps/vue-web/README.md)
- [Vue Admin 文档](../../../apps/vue-admin/README.md)
- [Element Plus 文档](https://element-plus.org/zh-CN/)
