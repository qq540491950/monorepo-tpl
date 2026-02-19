# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 技术栈

- **后端**: Go 1.25+ / Gin Web 框架
- **前端**: Vue 3.5+ / Vite 7+ / Pinia / Vue Router
- **包管理**: NPM workspaces (前端) + Go workspaces (后端)

## 常用命令

### 开发

```bash
# 首次初始化
npm install && go work sync && go mod tidy

# 启动所有服务（前端:5173 + 后端:8080）
npm run dev

# 仅启动前端
npm run dev:web

# 仅启动后端
cd apps/go-server && go run main.go
```

### 构建

```bash
npm run build              # 构建前端到 apps/vue-web/dist/
cd apps/go-server && go build -o server  # 构建 Go 二进制
```

### 代码质量

```bash
npm run lint               # ESLint + Oxlint 检查
npm run format             # Prettier 格式化
```

### Go 依赖管理

```bash
# 添加新依赖后必须同步
go work sync && go mod tidy
```

## 架构

```
monorepo-tpl/
├── apps/
│   ├── go-server/    # Go 后端 (Gin, 端口 8080)
│   └── vue-web/      # Vue 前端 (端口 5173)
└── packages/
    ├── backend/common/    # Go 共享包
    └── frontend/          # 前端共享包
        ├── ui/            # @frontend/ui
        └── utils/         # @frontend/utils
```

### 模块路径

- Go 后端: `example.com/monorepo/apps/go-server`
- Go 共享: `example.com/monorepo/packages/backend`
- 前端共享包通过 workspace 直接引用: `import { ... } from '@frontend/ui'`

### API 代理

Vite 开发服务器将 `/api/*` 代理到 `http://localhost:8080`。

### 路径别名 (Vite)

| 别名              | 路径                       |
| ----------------- | -------------------------- |
| `@`               | `apps/vue-web/src/`        |
| `@frontend/ui`    | `packages/frontend/ui/`    |
| `@frontend/utils` | `packages/frontend/utils/` |

## Go Workspace 开发流程

本项目使用 `go.work` 管理多模块。关键点：

1. **添加依赖**: 在子模块中 `go get`，然后回到根目录执行 `go work sync`
2. **本地引用**: 通过 workspace，`go-server` 可直接 import `packages/backend` 的代码
3. **提交前**: 执行 `go work sync && go mod tidy` 确保版本一致
