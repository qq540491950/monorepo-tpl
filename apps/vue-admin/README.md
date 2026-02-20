# Vue Admin

管理后台应用，基于 Vue 3 + Vite + Element Plus。

---

## 目录

- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [开发指南](#开发指南)
- [构建部署](#构建部署)
- [共享包使用](#共享包使用)

---

## 技术栈

| 技术         | 版本     | 说明          |
| ------------ | -------- | ------------- |
| Vue          | ^3.5.28  | 前端框架      |
| Vite         | ^7.3.1   | 构建工具      |
| Pinia        | ^3.0.4   | 状态管理      |
| Vue Router   | ^5.0.2   | 路由管理      |
| Element Plus | ^2.9.8   | UI 组件库     |
| UnoCSS       | latest   | 原子化 CSS    |
| Axios        | latest   | HTTP 请求     |
| CesiumJS     | ^1.138.0 | 3D 地球可视化 |

---

## 快速开始

### 开发

```bash
# 在项目根目录运行
npm run dev:admin

# 或进入目录运行
cd apps/vue-admin
npm run dev
```

访问 http://localhost:5174

### 构建

```bash
# 在项目根目录
npm run build:admin

# 或进入目录
cd apps/vue-admin
npm run build
```

输出目录：`dist/`

---

## 项目结构

```
vue-admin/
├── public/                  # 静态资源
│   └── favicon.ico
├── src/
│   ├── api/                # API 请求
│   │   └── user.js
│   ├── assets/             # 静态资源
│   │   ├── base.css
│   │   ├── main.css
│   │   └── svg/
│   ├── components/         # 公共组件
│   │   ├── HelloWorld.vue
│   │   ├── TheWelcome.vue
│   │   ├── WelcomeItem.vue
│   │   └── icons/
│   ├── composables/        # 组合式函数
│   │   └── useLoading.js
│   ├── layouts/            # 布局组件
│   │   └── DefaultLayout.vue
│   ├── router/             # 路由配置
│   │   └── index.js
│   ├── stores/             # Pinia 状态
│   │   ├── counter.js
│   │   └── user.js
│   ├── styles/             # 全局样式
│   │   └── global.css
│   ├── utils/              # 工具函数
│   │   └── request.js
│   ├── views/              # 页面视图
│   │   ├── HomeView.vue
│   │   └── AboutView.vue
│   ├── App.vue             # 根组件
│   └── main.js             # 入口文件
├── index.html              # HTML 模板
├── vite.config.js          # Vite 配置
├── jsconfig.json           # JS 配置
├── uno.config.js           # UnoCSS 配置
├── eslint.config.js        # ESLint 配置
└── package.json            # 项目配置
```

---

## 开发指南

### NPM Scripts

| 命令      | 说明           |
| --------- | -------------- |
| `dev`     | 启动开发服务器 |
| `build`   | 构建生产版本   |
| `preview` | 预览构建结果   |

### 路径别名

| 别名 | 路径   | 说明     |
| ---- | ------ | -------- |
| `@`  | `src/` | 源码路径 |

### API 代理

开发环境下 `/api` 请求代理到 `http://localhost:8081`：

```js
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:8081',
    changeOrigin: true
  }
}
```

### 代码规范

- 使用 ESLint + Prettier 进行代码检查和格式化
- 使用 Oxlint 加速 lint 检查
- 提交前自动执行增量检查

---

## 构建部署

### 构建

```bash
npm run build:admin
```

输出目录：`apps/vue-admin/dist/`

### 环境变量

创建 `.env.local` 或 `.env.production` 文件：

```env
# API 基础路径
VITE_API_BASE_URL=/api

# Cesium Ion Token (可选，用于 Cesium Ion 资源访问)
VITE_CESIUM_ION_TOKEN=your_cesium_ion_token
```

> **注意**：Cesium Ion Token 可从 https://cesium.com/ion/tokens 获取

### 部署建议

- 使用 Nginx 托管静态文件
- 配置 API 反向代理
- 开启 Gzip 压缩

---

## 共享包使用

### @frontend/ui（UI 样式库）

统一主题样式，通过 CSS 变量覆盖 Element Plus 默认样式。

```js
// main.js
import '@frontend/ui'
```

### @frontend/utils（工具函数）

共享工具函数库。

```js
import { someUtil } from '@frontend/utils'
```

### @frontend/cesium（CesiumJS 封装库）

CesiumJS Vue 响应式封装，包含 Viewer 管理、相机控制、图层管理、事件处理等功能。

```js
import { useViewer, useCamera, useLayers, useEvents } from '@frontend/cesium'

// 在组件中使用
const container = ref()
const { viewer, isReady } = useViewer(container, {
  ionToken: import.meta.env.VITE_CESIUM_ION_TOKEN
})
const { flyTo, zoomIn, zoomOut } = useCamera({ viewer })
const { addImageryLayer, enableTerrain } = useLayers({ viewer })
const { onClick, pick } = useEvents({ viewer })
```

### 主题定制

修改 `packages/frontend/ui/styles/_variables.scss` 统一调整主题：

```scss
:root {
  --el-color-primary: #409eff;
  --el-font-size-base: 14px;
}
```

---

## 相关文档

- [主项目 README](../../README.md)
- [AI 上下文指南](../../AGENTS.md)
- [Vue Web 文档](../vue-web/README.md)
- [UI 样式库文档](../../packages/frontend/ui/README.md)
- [工具函数库文档](../../packages/frontend/utils/README.md)
- [CesiumJS 封装库文档](../../packages/frontend/cesium/README.md)
