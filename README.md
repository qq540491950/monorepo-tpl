# Monorepo Template

一个包含 Go 后端和 Vue 前端的 Monorepo 项目模板。

## 项目结构

```
monorepo-tpl/
├── apps/                  # 应用程序
│   ├── go-server/        # Go 服务器应用
│   └── vue-web/          # Vue Web 应用
├── packages/              # 共享包
│   ├── backend/          # 后端共享代码
│   │   └── common/       # 通用模块
│   └── frontend/         # 前端共享包
│       ├── ui/           # UI 组件库
│       └── utils/        # 工具函数库
├── go.work               # Go workspace 配置
├── package.json          # NPM workspace 配置
└── README.md
```

## 技术栈

### 后端

- Go 1.25+
- Gin Web 框架

### 前端

- Vue 3.5+
- Vite 7+
- Pinia 状态管理
- Vue Router 路由

## 快速开始

### 环境要求

- Node.js ^20.19.0 || >=22.12.0
- Go 1.25+

### 初始化项目

首次克隆项目后，在根目录执行：

```bash
# 安装前端依赖
npm install

# 初始化 Go 工作区依赖
go work sync
go mod tidy
```

### 开发

```bash
# 启动所有服务（前端 + 后端）
npm run dev

# 仅启动前端（http://localhost:5173）
npm run dev:web

# 仅启动 Go 服务器（http://localhost:8080）
cd apps/go-server && go run main.go
```

### 构建

```bash
# 构建前端到 dist/
npm run build

# 构建 Go 服务器二进制
cd apps/go-server && go build -o server
```

## Go 依赖管理

### go.work 工作区

本项目使用 Go workspaces 管理多模块依赖。`go.work` 文件配置：

```go
go 1.25.1

use (
    ./apps/go-server
    ./packages/backend
)
```

### go work sync 使用流程

`go work sync` 是 Go 工作区模式下的核心命令，用于**同步所有子模块的依赖版本**。

#### 什么时候需要运行？

| 场景         | 说明                           |
| ------------ | ------------------------------ |
| 新增依赖后   | 给某个子模块添加了新的第三方库 |
| 升级依赖后   | 手动更新了某个模块的版本       |
| 提交代码前   | 确保所有 `go.mod` 文件版本统一 |
| CI/CD 流程中 | 执行测试或构建前确保环境一致   |

#### 标准开发流程

```bash
# 1. 给某个模块添加新依赖
cd apps/go-server
go get github.com/some/package@latest

# 2. 回到根目录同步版本
cd ../..
go work sync

# 3. 清理未使用的依赖
go mod tidy
```

#### 同步后验证

```bash
# 检查所有 go.mod 中的依赖版本
grep -r "package-name" apps/*/go.mod packages/*/go.mod
```

### 完整开发工作流

结合 npm 和 Go 的完整日常开发流程：

```bash
# 1. 进入仓库
cd monorepo-tpl

# 2. 更新前端依赖
npm install

# 3. 同步 Go 模块版本
go work sync

# 4. 启动开发环境
npm run dev
```

### CI/CD 检查

在 CI 流程中添加版本同步检查：

```bash
# go work sync 检查
go work sync
if [ -n "$(git status --porcelain)" ]; then
  echo "Error: go.mod files are not synced. Please run 'go work sync' locally."
  exit 1
fi
```

## 开发规范

### 代码风格

- 前端使用 ESLint + Prettier + Oxlint
- Go 使用 gofmt

### 提交规范

遵循 Conventional Commits 规范。

## License

MIT
