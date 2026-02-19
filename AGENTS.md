# AGENTS.md - AI Agent 项目上下文指南

> 本文件为 AI 助手提供项目上下文，帮助理解项目结构、技术栈和开发约定。

## 项目概述

这是一个 **Go + Vue 全栈 Monorepo 项目模板**，采用现代化的前后端分离架构，使用双 workspace 管理依赖。

### 技术栈

| 领域       | 技术                | 版本要求 |
| ---------- | ------------------- | -------- |
| 后端语言   | Go                  | 1.25.1+  |
| 后端框架   | Gin                 | v1.11.0  |
| 前端框架   | Vue 3               | ^3.5.28  |
| 构建工具   | Vite                | ^7.3.1   |
| 状态管理   | Pinia               | ^3.0.4   |
| 路由       | Vue Router          | ^5.0.2   |
| UI 库      | Element Plus        | ^2.9.8   |
| 代码检查   | ESLint + Oxlint     | -        |
| 代码格式化 | Prettier            | ^3.8.1   |
| Git 钩子   | Husky               | ^9.1.7   |
| 增量检查   | lint-staged         | ^16.2.7  |
| 提交规范   | commitlint + cz-git | -        |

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
│       └── src/
├── packages/                      # 共享包
│   ├── backend/                  # 后端共享代码
│   │   └── common/              # 通用模块
│   └── frontend/                 # 前端共享包
│       ├── ui/                  # UI 样式库 (@frontend/ui)
│       └── utils/               # 工具函数库 (@frontend/utils)
├── .husky/                        # Git 钩子
│   ├── pre-commit               # 提交前检查
│   └── commit-msg               # 提交消息验证
├── go.work                        # Go workspace 配置
├── package.json                   # NPM workspace 配置
├── commitlint.config.js           # 提交规范配置（含 cz-git 中文提示）
├── eslint.config.js               # ESLint Flat Config
├── .prettierrc.json               # Prettier 配置
└── .oxlintrc.json                 # Oxlint 配置
```

## 常用命令

### 初始化项目

```bash
# 安装前端依赖（自动初始化 husky）
npm install

# 初始化 Go 工作区依赖
go work sync && go mod tidy
```

### 开发

```bash
# 启动所有服务（前端 + 后端）
npm run dev

# 仅启动前端
npm run dev:web      # vue-web (http://localhost:5173)
npm run dev:admin    # vue-admin (http://localhost:5174)

# 仅启动后端
cd apps/go-server && go run main.go    # (http://localhost:8080)
cd apps/go-api && go run main.go       # (http://localhost:8081)
```

### 构建

```bash
# 构建前端
npm run build
npm run build:web      # 构建 vue-web 到 apps/vue-web/dist/
npm run build:admin    # 构建 vue-admin 到 apps/vue-admin/dist/

# 构建 Go 服务器二进制
cd apps/go-server && go build -o server
```

### 代码质量

```bash
# 运行 lint（ESLint + Oxlint）
npm run lint

# Go 格式化
npm run lint:go

# 格式化代码
npm run format

# 检查格式
npm run format:check
```

### 清理

```bash
npm run clean
```

## Git 钩子配置

### pre-commit（提交前检查）

自动执行增量检查，只处理暂存的文件：

| 文件模式                          | 检查命令          |
| --------------------------------- | ----------------- |
| `apps/vue-admin/**/*.{js,vue}`    | ESLint + Prettier |
| `apps/vue-web/**/*.{js,vue}`      | ESLint + Prettier |
| `packages/frontend/**/*.{js,vue}` | ESLint + Prettier |
| `apps/go-api/**/*.go`             | gofmt             |
| `apps/go-server/**/*.go`          | gofmt             |
| `packages/backend/**/*.go`        | gofmt             |
| `*.{json,css,scss,md}`            | Prettier          |

**特点**：只检查修改的项目，不影响其他项目。

### commit-msg（提交消息验证）

验证提交消息符合 Conventional Commits 规范。

## 提交规范

### 交互式提交（推荐）

```bash
npm run commit
```

显示中文提示，引导选择：

1. 提交类型
2. 提交范围
3. 简短描述
4. 详细描述（可选）

### 手动提交格式

```
<type>(<scope>): <subject>

# 示例
feat(web): 添加用户登录功能
fix(api): 修复请求超时问题
docs: 更新部署文档
```

### 提交类型

| 类型       | 说明     | Emoji |
| ---------- | -------- | ----- |
| `feat`     | 新增功能 | ✨    |
| `fix`      | 修复缺陷 | 🐛    |
| `docs`     | 文档更新 | 📝    |
| `style`    | 代码格式 | 💄    |
| `refactor` | 代码重构 | ♻️    |
| `perf`     | 性能提升 | ⚡️    |
| `test`     | 测试相关 | ✅    |
| `build`    | 构建相关 | 📦️    |
| `ci`       | 持续集成 | 🎡    |
| `revert`   | 回退代码 | ⏪️    |
| `chore`    | 其他修改 | 🔨    |

### 提交范围

| 范围     | 说明          |
| -------- | ------------- |
| `web`    | 前端 Web 应用 |
| `admin`  | 管理后台      |
| `api`    | Go API 服务   |
| `server` | Go 后端服务   |
| `common` | 共享模块      |
| `ui`     | UI 组件库     |
| `utils`  | 工具函数      |

## 开发约定

### 代码风格

| 语言/框架 | 格式化工具                 | 配置文件                                                 |
| --------- | -------------------------- | -------------------------------------------------------- |
| Vue/JS    | ESLint + Prettier + Oxlint | `eslint.config.js`, `.prettierrc.json`, `.oxlintrc.json` |
| Go        | gofmt                      | -                                                        |
| SCSS      | Prettier                   | `.prettierrc.json`                                       |

### 路径别名

| 别名              | 路径                       | 说明           |
| ----------------- | -------------------------- | -------------- |
| `@`               | `apps/vue-*/src/`          | Vue 源码路径   |
| `@frontend/ui`    | `packages/frontend/ui/`    | 前端 UI 样式库 |
| `@frontend/utils` | `packages/frontend/utils/` | 前端工具函数   |

### API 代理

Vite 开发服务器配置了 API 代理：

| 应用      | 代理路径 | 目标地址                |
| --------- | -------- | ----------------------- |
| vue-web   | `/api`   | `http://localhost:8080` |
| vue-admin | `/api`   | `http://localhost:8081` |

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

## License

MIT
