# Monorepo Template 项目上下文

## 项目概述

这是一个 **Go + Vue 全栈 Monorepo 项目模板**，采用现代化的前后端分离架构。

### 技术栈

| 领域        | 技术           | 版本    |
| ----------- | -------------- | ------- |
| 后端        | Go             | 1.25.1  |
| 后端框架    | Gin            | v1.10.0 |
| 前端        | Vue 3          | ^3.5.28 |
| 构建工具    | Vite           | ^7.3.1  |
| 状态管理    | Pinia          | ^3.0.4  |
| 路由        | Vue Router     | ^5.0.2  |
| 包管理      | npm workspaces | -       |
| Go 依赖管理 | Go workspaces  | -       |

### 项目结构

```
monorepo-tpl/
├── apps/                          # 应用程序
│   ├── go-server/                # Go 后端服务（端口 8080）
│   │   ├── go.mod               # Go 模块配置
│   │   ├── main.go              # 服务器入口
│   │   └── README.md
│   └── vue-web/                  # Vue 前端应用（端口 5173）
│       ├── src/
│       │   ├── assets/          # 静态资源
│       │   ├── components/      # Vue 组件
│       │   ├── router/          # 路由配置
│       │   ├── stores/          # Pinia 状态管理
│       │   ├── views/           # 页面视图
│       │   ├── App.vue          # 根组件
│       │   └── main.js          # 应用入口
│       ├── package.json
│       ├── vite.config.js       # Vite 配置（含 API 代理）
│       └── eslint.config.js     # ESLint 配置
├── packages/                      # 共享包
│   ├── backend/                  # 后端共享代码
│   │   ├── common/              # 通用模块
│   │   │   └── common.go
│   │   └── go.mod
│   └── frontend/                 # 前端共享包
│       ├── ui/                  # UI 组件库 (@frontend/ui)
│       │   ├── package.json
│       │   ├── index.js
│       │   └── README.md
│       └── utils/               # 工具函数库 (@frontend/utils)
│           ├── package.json
│           ├── index.js
│           └── README.md
├── go.work                        # Go workspace 配置
├── package.json                   # NPM workspace 配置
├── .gitignore
└── README.md
```

## 构建与运行

### 环境要求

- **Node.js**: ^20.19.0 || >=22.12.0
- **Go**: 1.25+

### 安装依赖

```bash
# 前端依赖（根目录）
npm install

# Go 依赖
go work sync
go mod tidy
```

### 开发命令

```bash
# 启动所有服务（并行运行前端和后端）
npm run dev

# 仅启动前端开发服务器（http://localhost:5173）
npm run dev:web

# 仅启动 Go 服务器（http://localhost:8080）
cd apps/go-server && go run main.go
```

### 构建命令

```bash
# 构建前端到 dist/
npm run build

# 构建 Go 服务器二进制
cd apps/go-server && go build -o server
```

### 代码质量

```bash
# 运行 lint（ESLint + Oxlint）
npm run lint

# 格式化代码
npm run format
```

### 清理

```bash
# 删除构建输出
npm run clean
```

## 开发约定

### 代码风格

- **前端**: ESLint + Prettier + Oxlint
  - 使用 `eslint.config.js` 配置
  - 使用 `.prettierrc.json` 配置格式化
  - 使用 `.oxlintrc.json` 配置 Oxlint
- **Go**: 使用 `gofmt` 格式化

### 路径别名

| 别名              | 路径                       |
| ----------------- | -------------------------- |
| `@`               | `apps/vue-web/src/`        |
| `@frontend/ui`    | `packages/frontend/ui/`    |
| `@frontend/utils` | `packages/frontend/utils/` |

### API 代理

Vite 开发服务器配置了 API 代理：

```js
'/api' -> 'http://localhost:8080'
```

前端请求 `/api/hello` 会自动代理到 Go 服务器的 `http://localhost:8080/api/hello`。

### Go 模块

- **apps/go-server**: `example.com/monorepo/apps/go-server`
- **packages/backend**: `example.com/monorepo/packages/backend`

Go workspace (`go.work`) 允许本地开发时直接引用共享包，无需发布。

### Go 依赖版本管理

Monorepo 中有多个 `go.mod` 文件，使用 `go work sync` 保证依赖版本一致：

```bash
# 同步所有模块的依赖版本
go work sync

# 清理未使用的依赖
go mod tidy
```

#### 何时运行 go work sync？

| 场景       | 说明                           |
| ---------- | ------------------------------ |
| 新增依赖后 | 给某个子模块添加了新的第三方库 |
| 升级依赖后 | 手动更新了某个模块的版本       |
| 提交代码前 | 确保所有 `go.mod` 文件版本统一 |

#### 标准流程

```bash
# 1. 添加新依赖
cd apps/go-server
go get github.com/some/package@latest

# 2. 同步版本
cd ../..
go work sync

# 3. 清理依赖
go mod tidy
```

### NPM Workspaces

根目录 `package.json` 配置了 workspaces：

```json
"workspaces": [
  "apps/*",
  "packages/frontend/*"
]
```

共享包可通过包名引用：

```js
import { ... } from '@frontend/ui'
import { ... } from '@frontend/utils'
```

## API 端点

Go 服务器提供的基础端点：

| 方法 | 路径         | 描述     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

## 文件说明

| 文件                          | 描述                                          |
| ----------------------------- | --------------------------------------------- |
| `go.work`                     | Go workspace 配置，管理多模块依赖             |
| `package.json`                | NPM 根配置，定义 workspaces 和脚本            |
| `.gitignore`                  | Git 忽略规则（node_modules, dist, vendor 等） |
| `apps/go-server/main.go`      | Go 服务器入口，使用 Gin 框架                  |
| `apps/vue-web/src/main.js`    | Vue 应用入口，初始化 Pinia 和 Router          |
| `apps/vue-web/vite.config.js` | Vite 配置，含别名和 API 代理                  |
