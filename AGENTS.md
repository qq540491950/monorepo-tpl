# AGENTS.md - AI Agent 项目上下文指南

> 本文件为 AI 助手提供项目上下文，帮助理解项目结构、技术栈和开发约定。

## 项目概述

这是一个 **Go + Vue 全栈 Monorepo 项目模板**，采用现代化的前后端分离架构，使用双 workspace 管理依赖。

### 技术栈

| 领域       | 技术           | 版本要求 |
| ---------- | -------------- | -------- |
| 后端语言   | Go             | 1.25.1+  |
| 后端框架   | Gin            | v1.10.0  |
| 前端框架   | Vue 3          | ^3.5.28  |
| 构建工具   | Vite           | ^7.3.1   |
| 状态管理   | Pinia          | ^3.0.4   |
| 路由       | Vue Router     | ^5.0.2   |
| UI 库      | Element Plus   | ^2.9.8   |
| 前端包管理 | npm workspaces | -        |
| 后端包管理 | Go workspaces  | -        |

### 环境要求

- **Node.js**: ^20.19.0 || >=22.12.0
- **Go**: 1.25.1+

## 项目结构

```
monorepo-tpl/
├── apps/                          # 应用程序
│   ├── go-api/                   # Go API 服务（端口 8081）
│   │   ├── go.mod
│   │   └── main.go
│   ├── go-server/                # Go 后端服务（端口 8080）
│   │   ├── go.mod
│   │   └── main.go
│   ├── vue-admin/                # Vue 管理后台（端口 5174）
│   │   └── src/
│   └── vue-web/                  # Vue Web 应用（端口 5173）
│       ├── src/
│       │   ├── assets/          # 静态资源
│       │   ├── components/      # Vue 组件
│       │   ├── router/          # 路由配置
│       │   ├── stores/          # Pinia 状态管理
│       │   ├── views/           # 页面视图
│       │   ├── App.vue          # 根组件
│       │   └── main.js          # 应用入口
│       ├── vite.config.js       # Vite 配置（含 API 代理）
│       └── eslint.config.js     # ESLint 配置
├── packages/                      # 共享包
│   ├── backend/                  # 后端共享代码
│   │   └── common/              # 通用模块
│   │       └── common.go
│   └── frontend/                 # 前端共享包
│       ├── ui/                  # UI 样式库 (@frontend/ui)
│       │   └── styles/          # SCSS 样式文件
│       └── utils/               # 工具函数库 (@frontend/utils)
│           └── index.js
├── go.work                        # Go workspace 配置
├── package.json                   # NPM workspace 配置
└── README.md
```

## 常用命令

### 初始化项目

```bash
# 安装前端依赖
npm install

# 初始化 Go 工作区依赖
go work sync && go mod tidy
```

### 开发

```bash
# 启动所有服务（前端 + 后端）
npm run dev

# 仅启动 Vue Web 前端（http://localhost:5173）
npm run dev:web

# 仅启动 Vue Admin 前端（http://localhost:5174）
npm run dev:admin

# 仅启动 Go 服务器（http://localhost:8080）
cd apps/go-server && go run main.go

# 仅启动 Go API（http://localhost:8081）
cd apps/go-api && go run main.go
```

### 构建

```bash
# 构建所有前端
npm run build

# 构建单个前端
npm run build:web      # 构建 vue-web 到 apps/vue-web/dist/
npm run build:admin    # 构建 vue-admin 到 apps/vue-admin/dist/

# 构建 Go 服务器二进制
cd apps/go-server && go build -o server
```

### 代码质量

```bash
# 运行 lint（ESLint + Oxlint）
npm run lint

# 格式化代码
npm run format

# 检查格式
npm run format:check
```

### 清理

```bash
# 删除构建输出
npm run clean
```

## 开发约定

### 代码风格

| 语言/框架 | 格式化工具                 | 配置文件                                                 |
| --------- | -------------------------- | -------------------------------------------------------- |
| Vue/JS    | ESLint + Prettier + Oxlint | `eslint.config.js`, `.prettierrc.json`, `.oxlintrc.json` |
| Go        | gofmt                      | -                                                        |

### 路径别名

| 别名              | 路径                       | 说明             |
| ----------------- | -------------------------- | ---------------- |
| `@`               | `apps/vue-web/src/`        | Vue Web 源码路径 |
| `@frontend/ui`    | `packages/frontend/ui/`    | 前端 UI 样式库   |
| `@frontend/utils` | `packages/frontend/utils/` | 前端工具函数     |

### API 代理

Vite 开发服务器配置了 API 代理：

| 应用       | 代理路径  | 目标地址               |
| ---------- | --------- | ---------------------- |
| vue-web    | `/api`    | `http://localhost:8080` |
| vue-admin  | `/api`    | `http://localhost:8081` |

## Go Workspace 开发指南

### go.work 配置

```go
go 1.25.1

use (
    ./apps/go-api
    ./apps/go-server
    ./packages/backend/common
)
```

### Go 模块路径

- **apps/go-server**: `example.com/monorepo/apps/go-server`
- **apps/go-api**: `example.com/monorepo/apps/go-api`
- **packages/backend/common**: `example.com/monorepo/packages/backend`

### 依赖管理流程

```bash
# 1. 添加新依赖
cd apps/go-server
go get github.com/some/package@latest

# 2. 回到根目录同步版本
cd ../..
go work sync && go mod tidy
```

### 何时运行 go work sync？

| 场景         | 说明                           |
| ------------ | ------------------------------ |
| 新增依赖后   | 给某个子模块添加了新的第三方库 |
| 升级依赖后   | 手动更新了某个模块的版本       |
| 提交代码前   | 确保所有 `go.mod` 文件版本统一 |
| CI/CD 流程中 | 执行测试或构建前确保环境一致   |

## NPM Workspaces 使用

### workspace 配置

```json
{
  "workspaces": ["apps/*", "packages/frontend/*"]
}
```

### 引用共享包

```js
// 引用 UI 样式库
import '@frontend/ui'

// 引用工具函数
import { ... } from '@frontend/utils'
```

## API 端点

### Go Server (端口 8080)

| 方法 | 路径         | 描述     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

### Go API (端口 8081)

| 方法 | 路径         | 描述     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

## 前端架构

### Vue Web / Vue Admin 目录结构

```
src/
├── assets/          # 静态资源（CSS、图片）
│   ├── base.css    # 基础样式
│   └── main.css    # 主样式
├── components/      # 可复用组件
│   ├── HelloWorld.vue
│   ├── TheWelcome.vue
│   └── icons/      # 图标组件
├── router/          # 路由配置
│   └── index.js
├── stores/          # Pinia 状态管理
│   └── counter.js
├── views/           # 页面视图
│   ├── HomeView.vue
│   └── AboutView.vue
├── App.vue          # 根组件
└── main.js          # 应用入口
```

### 技术要点

- **Vue 3 Composition API**: 推荐使用 `<script setup>` 语法
- **Pinia**: 状态管理，支持 Composition API
- **Vue Router 5**: 路由管理
- **Element Plus**: UI 组件库

## ESLint 配置继承

子项目可创建 `eslint.config.js` 继承根配置：

```js
import { defineConfig } from 'eslint/config'
import baseConfig from '../../eslint.config.js'

export default defineConfig([
  ...baseConfig,
  {
    name: 'project/overrides',
    files: ['**/*.vue'],
    rules: {
      // 项目特定规则
    }
  }
])
```

## 提交规范

遵循 Conventional Commits 规范：

- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 重构
- `test:` 测试相关
- `chore:` 构建/工具相关

## License

MIT