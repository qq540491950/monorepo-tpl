# Go Server

基于 Gin 框架的后端服务，遵循 Go 最佳实践和分层架构。

---

## 目录

- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [开发指南](#开发指南)
- [API 端点](#api-端点)
- [配置说明](#配置说明)
- [架构设计](#架构设计)

---

## 技术栈

| 技术  | 版本     | 说明          |
| ----- | -------- | ------------- |
| Go    | 1.25.1+  | 编程语言      |
| Gin   | v1.11.0  | HTTP Web 框架 |
| GORM  | latest   | ORM 库        |
| Redis | optional | 缓存          |
| NATS  | optional | 消息队列      |

---

## 项目结构

```
go-server/
├── cmd/
│   └── server/
│       └── main.go           # 入口点
├── internal/                  # 内部代码（不对外暴露）
│   ├── config/               # 配置管理
│   │   └── config.go
│   ├── handler/              # HTTP 处理器
│   │   ├── health_handler.go
│   │   └── user_handler.go
│   ├── middleware/           # 中间件
│   │   └── middleware.go
│   ├── model/                # 数据模型
│   │   └── model.go
│   ├── repository/           # 数据访问层
│   │   └── user_repository.go
│   ├── router/               # 路由配置
│   │   └── router.go
│   └── service/              # 业务逻辑层
│       └── user_service.go
├── pkg/                       # 公共包（可对外暴露）
│   ├── database/             # 数据库连接
│   │   └── database.go
│   └── response/             # 统一响应
│       └── response.go
├── data/                      # SQLite 数据库文件
├── go.mod
├── go.sum
├── Makefile
└── README.md
```

---

## 快速开始

### 安装依赖

```bash
make deps
# 或
go mod download
```

### 运行服务

```bash
make run
# 或
go run ./cmd/server
```

服务将在 `http://localhost:8080` 启动。

### 开发模式

```bash
make dev
```

需要先安装 [air](https://github.com/air-verse/air)：

```bash
go install github.com/air-verse/air@latest
```

### 构建二进制

```bash
make build
# 或
go build -o server ./cmd/server
```

---

## 开发指南

### Makefile 命令

| 命令         | 说明               |
| ------------ | ------------------ |
| `make deps`  | 安装依赖           |
| `make build` | 构建二进制文件     |
| `make run`   | 运行服务           |
| `make dev`   | 开发模式（热重载） |
| `make test`  | 运行测试           |
| `make clean` | 清理构建产物       |
| `make fmt`   | 格式化代码         |
| `make lint`  | 代码检查           |
| `make tidy`  | 整理依赖           |
| `make help`  | 显示帮助           |

### 引用共享包

```go
import "example.com/monorepo/packages/backend/common"
```

### 添加新功能

1. 在 `internal/model/` 定义数据模型
2. 在 `internal/repository/` 实现数据访问
3. 在 `internal/service/` 实现业务逻辑
4. 在 `internal/handler/` 实现 HTTP 处理
5. 在 `internal/router/` 注册路由

---

## API 端点

### 健康检查

| 方法 | 路径      | 说明     |
| ---- | --------- | -------- |
| GET  | `/health` | 健康检查 |
| GET  | `/ready`  | 就绪检查 |

### 用户 API

| 方法   | 路径                     | 说明     |
| ------ | ------------------------ | -------- |
| POST   | `/api/v1/users/register` | 用户注册 |
| POST   | `/api/v1/users/login`    | 用户登录 |
| GET    | `/api/v1/users`          | 用户列表 |
| GET    | `/api/v1/users/:id`      | 用户详情 |
| PUT    | `/api/v1/users/:id`      | 更新用户 |
| DELETE | `/api/v1/users/:id`      | 删除用户 |

### 示例请求

```bash
# 健康检查
curl http://localhost:8080/health

# 用户注册
curl -X POST http://localhost:8080/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456"}'

# 用户登录
curl -X POST http://localhost:8080/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456"}'

# 用户列表
curl http://localhost:8080/api/v1/users
```

---

## 配置说明

### 环境变量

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

### 数据库配置

#### SQLite（默认）

```bash
# 无需额外配置，自动创建 data/app.db
```

#### MySQL

```bash
export DB_DRIVER=mysql
export DB_HOST=localhost
export DB_PORT=3306
export DB_USER=root
export DB_PASSWORD=your_password
export DB_NAME=app
```

---

## 架构设计

### 分层架构

```
┌─────────────────────────────────────┐
│           Handler (HTTP)            │  ← 处理 HTTP 请求
├─────────────────────────────────────┤
│           Service (业务)            │  ← 业务逻辑
├─────────────────────────────────────┤
│         Repository (数据)           │  ← 数据访问
├─────────────────────────────────────┤
│           Database (存储)           │  ← 数据存储
└─────────────────────────────────────┘
```

### 设计原则

1. **Accept interfaces, return structs**
   - 函数接受接口，返回结构体
   - 便于测试和扩展

2. **Dependency injection**
   - 依赖注入，避免全局状态
   - 通过构造函数传递依赖

3. **Error wrapping**
   - 错误包装，保留上下文
   - 使用 `fmt.Errorf("operation failed: %w", err)`

4. **Graceful shutdown**
   - 优雅关闭，确保请求处理完成
   - 监听系统信号

### 目录职责

| 目录        | 职责                      | 对外暴露 |
| ----------- | ------------------------- | -------- |
| `cmd/`      | 应用入口                  | -        |
| `internal/` | 内���实现，不可被外部引用 | ❌       |
| `pkg/`      | 公共库，可被外部引用      | ✅       |

---

## 相关文档

- [主项目 README](../../README.md)
- [AI 上下文指南](../../AGENTS.md)
- [Go API 文档](../go-api/README.md)
- [共享包文档](../../packages/backend/common/README.md)
