# Monorepo Template

一个包含 Go 后端和 Vue 前端的 Monorepo 项目模板。

## 项目结构

```
monorepo-tpl/
├── apps/                      # 应用程序
│   ├── go-api/               # Go API 服务（端口 8081）
│   ├── go-server/            # Go 后端服务（端口 8080）
│   ├── vue-admin/            # Vue 管理后台（端口 5174）
│   └── vue-web/              # Vue Web 应用（端口 5173）
├── packages/                  # 共享包
│   ├── backend/              # 后端共享代码
│   │   └── common/           # 通用模块
│   └── frontend/             # 前端共享包
│       ├── ui/               # UI 样式库 (@frontend/ui)
│       └── utils/            # 工具函数库 (@frontend/utils)
├── .husky/                    # Git 钩子配置
│   ├── pre-commit            # 提交前检查
│   └── commit-msg            # 提交消息验证
├── go.work                    # Go workspace 配置
├── package.json               # NPM workspace 配置
├── commitlint.config.js       # 提交规范配置
├── eslint.config.js           # ESLint 配置
├── .prettierrc.json           # Prettier 配置
└── .oxlintrc.json             # Oxlint 配置
```

## 技术栈

### 后端

| 技术 | 版本    |
| ---- | ------- |
| Go   | 1.25.1+ |
| Gin  | v1.11.0 |

### 前端

| 技术         | 版本    |
| ------------ | ------- |
| Vue          | ^3.5.28 |
| Vite         | ^7.3.1  |
| Pinia        | ^3.0.4  |
| Vue Router   | ^5.0.2  |
| Element Plus | ^2.9.8  |

### 开发工具

| 工具            | 用途       |
| --------------- | ---------- |
| ESLint + Oxlint | 代码检查   |
| Prettier        | 代码格式化 |
| Husky           | Git 钩子   |
| lint-staged     | 增量检查   |
| commitlint      | 提交规范   |
| cz-git          | 交互式提交 |

## 环境要求

- **Node.js**: ^20.19.0 || >=22.12.0
- **Go**: 1.25.1+

## 快速开始

### 初始化项目

```bash
# 安装前端依赖（自动初始化 husky）
npm install

# 初始化 Go 工作区依赖
go work sync
go mod tidy
```

### 开发

```bash
# 启动所有服务
npm run dev

# 启动前端
npm run dev:web      # vue-web (http://localhost:5173)
npm run dev:admin    # vue-admin (http://localhost:5174)

# 启动后端
cd apps/go-server && go run main.go    # (http://localhost:8080)
cd apps/go-api && go run main.go       # (http://localhost:8081)
```

### 构建

```bash
# 构建前端
npm run build
npm run build:web
npm run build:admin

# 构建 Go 服务
cd apps/go-server && go build -o server
```

## 代码质量

### Lint 检查

```bash
# 前端检查（ESLint + Oxlint）
npm run lint

# Go 格式化
npm run lint:go

# 代码格式化
npm run format
```

### Git 钩子

项目配置了自动化的 Git 钩子：

#### pre-commit

提交前自动执行增量检查：

| 文件类型                      | 检查命令          |
| ----------------------------- | ----------------- |
| `*.js, *.vue`                 | ESLint + Prettier |
| `*.go`                        | gofmt             |
| `*.json, *.css, *.scss, *.md` | Prettier          |

只检查**暂存的文件**，不影响其他项目。

#### commit-msg

验证提交消息符合 Conventional Commits 规范。

## 提交规范

### 交互式提交（推荐）

```bash
npm run commit
```

按提示选择类型、范围、描述，自动生成规范消息。

### 手动提交

```
<type>(<scope>): <subject>

# 示例
feat(web): 添加用户登录功能
fix(api): 修复请求超时问题
docs: 更新部署文档
chore: 升级依赖版本
```

#### 提交类型

| 类型       | 说明     |
| ---------- | -------- |
| `feat`     | 新功能   |
| `fix`      | 修复 bug |
| `docs`     | 文档更新 |
| `style`    | 代码格式 |
| `refactor` | 重构     |
| `perf`     | 性能优化 |
| `test`     | 测试     |
| `build`    | 构建     |
| `ci`       | CI/CD    |
| `chore`    | 其他     |
| `revert`   | 回退     |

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

## Go Workspace

### go.work 配置

```go
go 1.25.1

use (
    ./apps/go-api
    ./apps/go-server
    ./packages/backend/common
)
```

### 依赖管理

```bash
# 添加依赖
cd apps/go-server
go get github.com/some/package@latest

# 同步版本
cd ../..
go work sync && go mod tidy
```

## NPM Workspaces

### 引用共享包

```js
// UI 样式库
import '@frontend/ui'

// 工具函数
import { ... } from '@frontend/utils'
```

## API 端点

### Go Server (8080)

| 方法 | 路径         | 说明     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

### Go API (8081)

| 方法 | 路径         | 说明     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

## License

MIT
