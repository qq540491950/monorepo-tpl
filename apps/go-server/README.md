# Go Server Template

基于 Gin 框架的后端服务模板，遵循 Go 最佳实践。

## 特性

- **框架**: Gin (高性能 HTTP 框架)
- **ORM**: GORM (支持 MySQL、SQLite)
- **缓存**: Redis
- **消息队列**: NATS
- **架构**: 分层架构 (Handler → Service → Repository)

## 项目结构

```
go-server/
├── cmd/
│   └── server/
│       └── main.go           # 入口点
├── internal/
│   ├── config/               # 配置管理
│   ├── handler/              # HTTP 处理器
│   ├── middleware/           # 中间件
│   ├── model/                # 数据模型
│   ├── repository/           # 数据访问层
│   ├── router/               # 路由配置
│   └── service/              # 业务逻辑层
├── pkg/
│   ├── database/             # 数据库连接
│   └── response/             # 统一响应
├── data/                     # SQLite 数据库文件
├── go.mod
├── go.sum
└── Makefile
```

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

需要先安装 [air](https://github.com/air-verse/air)。

## 环境变量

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

## Makefile 命令

```bash
make build    # 构建
make run      # 运行
make test     # 测试
make clean    # 清理
make fmt      # 格式化
make lint     # 代码检查
make tidy     # 整理依赖
make help     # 帮助
```

## 架构设计

### 分层架构

```
Handler (HTTP 处理)
    ↓
Service (业务逻辑)
    ↓
Repository (数据访问)
    ↓
Database (数据库)
```

### 设计原则

1. **Accept interfaces, return structs** - 函数接受接口，返回结构体
2. **Dependency injection** - 依赖注入，避免全局状态
3. **Error wrapping** - 错误包装，保留上下文
4. **Graceful shutdown** - 优雅关闭，确保请求处理完成
