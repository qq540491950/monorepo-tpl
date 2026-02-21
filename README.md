# Monorepo Template

一个现代化的 **Go + Vue 全栈 Monorepo 项目模板**，采用前后端分离架构，双 workspace 管理依赖。

---

## 目录

- [技术栈](#技术栈)
- [环境要求](#环境要求)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [开发指南](#开发指南)
- [构建部署](#构建部署)
- [代码质量](#代码质量)
- [Git 工作流](#git-工作流)
- [共享包使用](#共享包使用)
- [API 文档](#api-文档)

---

## 技术栈

### 后端

| 技术  | 版本     | 说明          |
| ----- | -------- | ------------- |
| Go    | 1.25.1+  | 编程语言      |
| Gin   | v1.11.0  | HTTP Web 框架 |
| GORM  | latest   | ORM 库        |
| Redis | optional | 缓存          |
| NATS  | optional | 消息队列      |

### 前端

| 技术         | 版本     | 说明          |
| ------------ | -------- | ------------- |
| Vue          | ^3.5.28  | 前端框架      |
| Vite         | ^7.3.1   | 构建工具      |
| Pinia        | ^3.0.4   | 状态管理      |
| Vue Router   | ^5.0.2   | 路由管理      |
| Element Plus | ^2.9.8   | UI 组件库     |
| UnoCSS       | latest   | 原子化 CSS    |
| CesiumJS     | ^1.138.0 | 3D 地球可视化 |

### 开发工具

| 工具            | 用途       | 配置文件                             |
| --------------- | ---------- | ------------------------------------ |
| ESLint + Oxlint | 代码检查   | `eslint.config.js`, `.oxlintrc.json` |
| Prettier        | 代码格式化 | `.prettierrc.json`                   |
| Husky           | Git 钩子   | `.husky/`                            |
| lint-staged     | 增量检查   | `package.json` → `lint-staged`       |
| commitlint      | 提交规范   | `commitlint.config.js`               |
| cz-git          | 交互式提交 | `commitlint.config.js` → `prompt`    |

---

## 环境要求

| 工具    | 版本要求                | 检查命令        |
| ------- | ----------------------- | --------------- |
| Node.js | ^20.19.0 \|\| >=22.12.0 | `node -v`       |
| Go      | 1.25.1+                 | `go version`    |
| Git     | 2.x+                    | `git --version` |

---

## 项目结构

```
monorepo-tpl/
├── apps/                              # 应用程序
│   ├── go-api/                        # Go API 服务 (端口 8081)
│   │   ├── main.go                    # 入口文件
│   │   ├── go.mod                     # Go 模块定义
│   │   └── README.md                  # 项目文档
│   ├── go-server/                     # Go 后端服务 (端口 8080)
│   │   ├── cmd/server/main.go         # 入口文件
│   │   ├── internal/                  # 内部代码
│   │   │   ├── config/                # 配置管理
│   │   │   ├── handler/               # HTTP 处理器
│   │   │   ├── middleware/            # 中间件
│   │   │   ├── model/                 # 数据模型
│   │   │   ├── repository/            # 数据访问层
│   │   │   ├── router/                # 路由配置
│   │   │   └── service/               # 业务逻辑层
│   │   ├── pkg/                       # 公共包
│   │   ├── Makefile                   # 构建命令
│   │   └── README.md                  # 项目文档
│   ├── vue-admin/                     # Vue 管理后台 (端口 5174)
│   │   ├── src/
│   │   │   ├── api/                   # API 请求
│   │   │   ├── components/            # 组件
│   │   │   ├── composables/           # 组合式函数
│   │   │   ├── layouts/               # 布局组件
│   │   │   ├── router/                # 路由配置
│   │   │   ├── stores/                # Pinia 状态
│   │   │   ├── styles/                # 全局样式
│   │   │   ├── utils/                 # 工具函数
│   │   │   └── views/                 # 页面视图
│   │   ├── vite.config.js             # Vite 配置
│   │   └── README.md                  # 项目文档
│   └── vue-web/                       # Vue Web 应用 (端口 5173)
│       └── ...                        # 结构同 vue-admin
│
├── packages/                          # 共享包
│   ├── backend/                       # 后端共享代码
│   │   └── common/                    # 通用模块
│   │       ├── common.go              # 公共函数（版本号）
│   │       ├── config/                # 配置管理
│   │       ├── middleware/            # Gin 中间件
│   │       ├── response/              # 统一响应格式
│   │       ├── go.mod                 # Go 模块定义
│   │       └── README.md              # 使用文档
│   └── frontend/                      # 前端共享包
│       ├── ui/                        # UI 样式库 (@frontend/ui)
│       │   ├── styles/                # 样式文件
│       │   │   ├── index.scss         # 样式入口
│       │   │   ├── _variables.scss    # CSS 变量
│       │   │   └── theme.scss         # 主题样式
│       │   ├── package.json           # NPM 包定义
│       │   └── README.md              # 使用文档
│       ├── utils/                     # 工具函数库 (@frontend/utils)
│       │   ├── index.js               # 导出入口
│       │   ├── package.json           # NPM 包定义
│       │   └── README.md              # 使用文档
│       └── cesium/                    # CesiumJS 封装库 (@frontend/cesium)
│           ├── core/                  # 核心模块 (Viewer 创建/销毁)
│           ├── composables/           # Vue Composables (useViewer, useCamera 等)
│           ├── utils/                 # 工具函数 (坐标转换, 颜色处理)
│           ├── types/                 # TypeScript 类型定义
│           ├── package.json           # NPM 包定义
│           └── README.md              # 使用文档
│
├── .husky/                            # Git 钩子
│   ├── pre-commit                     # 提交前检查
│   └── commit-msg                     # 提交消息验证
│
├── go.work                            # Go workspace 配置
├── package.json                       # NPM workspace 配置
├── commitlint.config.js               # 提交规范配置
├── eslint.config.js                   # ESLint Flat Config
├── .prettierrc.json                   # Prettier 配置
├── .oxlintrc.json                     # Oxlint 配置
├── AGENTS.md                          # AI Agent 上下文指南
└── README.md                          # 本文档
```

---

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd monorepo-tpl
```

### 2. 安装依赖

```bash
# 安装前端依赖（自动初始化 husky）
npm install

# 初始化 Go 工作区
go work sync && go mod tidy
```

### 3. 启动开发服务

```bash
# 启动所有服务（前端 + 后端）
npm run dev

# 或分别启动
npm run dev:web      # vue-web (http://localhost:5173)
npm run dev:admin    # vue-admin (http://localhost:5174)

# 后端服务
cd apps/go-server && go run ./cmd/server    # (http://localhost:8080)
cd apps/go-api && go run main.go            # (http://localhost:8081)
```

---

## 开发指南

### NPM Scripts

| 命令                   | 说明                       |
| ---------------------- | -------------------------- |
| `npm run dev`          | 启动所有前端开发服务器     |
| `npm run dev:web`      | 启动 vue-web (端口 5173)   |
| `npm run dev:admin`    | 启动 vue-admin (端口 5174) |
| `npm run build`        | 构建所有前端项目           |
| `npm run build:web`    | 构建 vue-web               |
| `npm run build:admin`  | 构建 vue-admin             |
| `npm run lint`         | 运行 ESLint + Oxlint 检查  |
| `npm run lint:go`      | 格式化 Go 代码             |
| `npm run format`       | 格式化所有代码             |
| `npm run format:check` | 检查代码格式               |
| `npm run clean`        | 清理构建产物               |
| `npm run commit`       | 交互式提交（推荐）         |

### Go Makefile 命令

在 `apps/go-server` 目录下：

```bash
make build    # 构建二进制文件
make run      # 运行服务
make test     # 运行测试
make clean    # 清理构建产物
make fmt      # 格式化代码
make lint     # 代码检查
make tidy     # 整理依赖
make help     # 显示帮助
```

### 路径别名

| 别名               | 路径                        | 说明            |
| ------------------ | --------------------------- | --------------- |
| `@`                | `apps/vue-*/src/`           | Vue 源码路径    |
| `@frontend/ui`     | `packages/frontend/ui/`     | 前端 UI 样式库  |
| `@frontend/utils`  | `packages/frontend/utils/`  | 前端工具函数    |
| `@frontend/cesium` | `packages/frontend/cesium/` | CesiumJS 封装库 |

### API 代理配置

| 应用      | 代理路径 | 目标地址                |
| --------- | -------- | ----------------------- |
| vue-web   | `/api`   | `http://localhost:8080` |
| vue-admin | `/api`   | `http://localhost:8081` |

---

## 构建部署

### 前端构建

```bash
# 构建所有前端项目
npm run build

# 单独构建
npm run build:web      # 输出到 apps/vue-web/dist/
npm run build:admin    # 输出到 apps/vue-admin/dist/
```

### 后端构建

```bash
# Go Server
cd apps/go-server
go build -o server ./cmd/server

# Go API
cd apps/go-api
go build -o api
```

### 环境变量

Go Server 支持以下环境变量：

| 变量            | 说明           | 默认值                  |
| --------------- | -------------- | ----------------------- |
| `SERVER_HOST`   | 服务地址       | `0.0.0.0`               |
| `SERVER_PORT`   | 服务端口       | `8080`                  |
| `GIN_MODE`      | 运行模式       | `debug`                 |
| `DB_DRIVER`     | 数据库类型     | `sqlite`                |
| `DB_HOST`       | MySQL 主机     | `localhost`             |
| `DB_PORT`       | MySQL 端口     | `3306`                  |
| `DB_USER`       | MySQL 用户     | `root`                  |
| `DB_PASSWORD`   | MySQL 密码     | `""`                    |
| `DB_NAME`       | 数据库名       | `app`                   |
| `SQLITE_PATH`   | SQLite 路径    | `./data/app.db`         |
| `REDIS_ENABLED` | 是否启用 Redis | `false`                 |
| `REDIS_HOST`    | Redis 主机     | `localhost`             |
| `REDIS_PORT`    | Redis 端口     | `6379`                  |
| `NATS_ENABLED`  | 是否启用 NATS  | `false`                 |
| `NATS_URL`      | NATS 地址      | `nats://localhost:4222` |

---

## 代码质量

### 代码检查

```bash
# 前端检查（ESLint + Oxlint）
npm run lint

# Go 格式化
npm run lint:go

# 格式化所有代码
npm run format

# 检查代码格式
npm run format:check
```

### Git 钩子

#### pre-commit（提交前检查）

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

#### commit-msg（提交消息验证）

验证提交消息符合 Conventional Commits 规范。

### 代码风格配置

| 语言/框架 | 格式化工具                 | 配置文件                                                 |
| --------- | -------------------------- | -------------------------------------------------------- |
| Vue/JS    | ESLint + Prettier + Oxlint | `eslint.config.js`, `.prettierrc.json`, `.oxlintrc.json` |
| Go        | gofmt                      | -                                                        |
| SCSS      | Prettier                   | `.prettierrc.json`                                       |

---

## Git 工作流

### 提交规范

#### 交互式提交（推荐）

```bash
npm run commit
```

显示中文提示，引导选择：

1. 提交类型
2. 提交范围
3. 简短描述
4. 详细描述（可选）

#### 手动提交格式

```
<type>(<scope>): <subject>

# 示例
feat(web): 添加用户登录功能
fix(api): 修复请求超时问题
docs: 更新部署文档
```

#### 提交类型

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

#### 提交范围

| 范围     | 说明          |
| -------- | ------------- |
| `web`    | 前端 Web 应用 |
| `admin`  | 管理后台      |
| `api`    | Go API 服务   |
| `server` | Go 后端服务   |
| `common` | 共享模块      |
| `ui`     | UI 组件库     |
| `utils`  | 工具函数      |

---

## 共享包使用

### NPM Workspaces

项目使用 NPM Workspaces 管理前端共享包：

```json
{
  "workspaces": ["apps/*", "packages/frontend/*"]
}
```

### 引用共享包

```js
// 引用 UI 样式库（在 main.js 中）
import '@frontend/ui'

// 引用工具函数
import { someUtil } from '@frontend/utils'

// 引用 CesiumJS 封装库
import { useViewer, useCamera, useLayers, useEvents } from '@frontend/cesium'
```

### CesiumJS 使用示例

```vue
<script setup>
import { ref } from 'vue'
import { useViewer, useCamera } from '@frontend/cesium'

const container = ref()
const ionToken = import.meta.env.VITE_CESIUM_ION_TOKEN

const { viewer, isReady } = useViewer(container, { ionToken })
const { flyTo, zoomIn, zoomOut } = useCamera({ viewer })
</script>

<template>
  <div ref="container" class="cesium-container"></div>
</template>

<style scoped>
.cesium-container {
  width: 100%;
  height: 100vh;
}
</style>
```

**环境变量**：在 `.env.local` 中配置 Cesium Ion Token：

```env
VITE_CESIUM_ION_TOKEN=your_cesium_ion_token
```

### Go Workspace

项目使用 Go Workspace 管理后端共享代码：

```go
// go.work
go 1.25.1

use (
    ./apps/go-api
    ./apps/go-server
    ./packages/backend/common
)
```

### Go 模块引用

```go
import (
    "example.com/monorepo/packages/backend/common/config"
    "example.com/monorepo/packages/backend/common/middleware"
    "example.com/monorepo/packages/backend/common/response"
)

// 使用配置
cfg := config.Load()

// 使用中间件
r.Use(middleware.Logger())
r.Use(middleware.CORS())

// 使用统一响应
response.Success(c, data)
response.Error(c, 400, "参数错误")
```

### 依赖管理流程

#### Go 依赖

```bash
# 1. 在具体项目中添加依赖
cd apps/go-server
go get github.com/some/package@latest

# 2. 回到根目录同步
cd ../..
go work sync && go mod tidy
```

#### NPM 依赖

```bash
# 添加到根目录（所有项目共享）
npm install -D <package>

# 添加到特定项目
npm install <package> --workspace=apps/vue-web
```

---

## API 文档

### Go Server (端口 8080)

#### 健康检查

| 方法 | 路径      | 说明     |
| ---- | --------- | -------- |
| GET  | `/health` | 健康检查 |
| GET  | `/ready`  | 就绪检查 |

#### 用户 API

| 方法   | 路径                     | 说明     |
| ------ | ------------------------ | -------- |
| POST   | `/api/v1/users/register` | 用户注册 |
| POST   | `/api/v1/users/login`    | 用户登录 |
| GET    | `/api/v1/users`          | 用户列表 |
| GET    | `/api/v1/users/:id`      | 用户详情 |
| PUT    | `/api/v1/users/:id`      | 更新用户 |
| DELETE | `/api/v1/users/:id`      | 删除用户 |

### Go API (端口 8081)

| 方法 | 路径         | 说明     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康��查 |
| GET  | `/api/hello` | 测试端点 |

---

## 许可证

MIT License
