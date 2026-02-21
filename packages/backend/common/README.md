# Backend Common

共享的后端工具包和通用组件。

---

## 目录

- [模块说明](#模块说明)
- [使用方法](#使用方法)
- [开发指南](#开发指南)

---

## 模块说明

### 当前模块

| 模块          | 文件                       | 说明                                         |
| ------------- | -------------------------- | -------------------------------------------- |
| `common.go`   | `common.go`                | 公共函数（版本号）                           |
| `config/`     | `config/config.go`         | 配置管理（环境变量加载）                     |
| `middleware/` | `middleware/middleware.go` | Gin 中间件（Logger/CORS/Recovery/RequestID） |
| `response/`   | `response/response.go`     | 统一响应格式（Success/Error/PageData）       |

### config 模块

配置管理模块，支持从环境变量加载配置：

```go
import "example.com/monorepo/packages/backend/common/config"

cfg := config.Load()
fmt.Printf("Server: %s:%d", cfg.Server.Host, cfg.Server.Port)
```

**支持的配置项**：

| 环境变量         | 默认值                  | 说明              |
| ---------------- | ----------------------- | ----------------- |
| `SERVER_HOST`    | `0.0.0.0`               | 服务器监听地址    |
| `SERVER_PORT`    | `8080`                  | 服务器端口        |
| `GIN_MODE`       | `debug`                 | Gin 运行模式      |
| `DB_DRIVER`      | `sqlite`                | 数据库驱动        |
| `DB_HOST`        | `localhost`             | 数据库主机        |
| `DB_PORT`        | `3306`                  | 数据库端口        |
| `DB_USER`        | `root`                  | 数据库用户        |
| `DB_PASSWORD`    | ``                      | 数据库密码        |
| `DB_NAME`        | `app`                   | 数据库名称        |
| `SQLITE_PATH`    | `./data/app.db`         | SQLite 数据库路径 |
| `REDIS_HOST`     | `localhost`             | Redis 主机        |
| `REDIS_PORT`     | `6379`                  | Redis 端口        |
| `REDIS_PASSWORD` | ``                      | Redis 密码        |
| `REDIS_DB`       | `0`                     | Redis 数据库      |
| `REDIS_ENABLED`  | `false`                 | 是否启用 Redis    |
| `NATS_URL`       | `nats://localhost:4222` | NATS 地址         |
| `NATS_ENABLED`   | `false`                 | 是否启用 NATS     |
| `LOG_LEVEL`      | `info`                  | 日志级别          |
| `LOG_FORMAT`     | `json`                  | 日志格式          |

### middleware 模块

Gin 中间件模块：

```go
import "example.com/monorepo/packages/backend/common/middleware"

r := gin.New()
r.Use(middleware.Logger())      // 请求日志
r.Use(middleware.Recovery())    // Panic 恢复
r.Use(middleware.CORS())        // 跨域支持
r.Use(middleware.RequestID())   // 请求 ID 追踪
```

### response 模块

统一响应格式模块：

```go
import "example.com/monorepo/packages/backend/common/response"

// 成功响应
response.Success(c, data)

// 带消息的成功响应
response.SuccessWithMessage(c, "操作成功", data)

// 分页响应
response.SuccessPage(c, list, total, page, pageSize)

// 错误响应
response.BadRequest(c, "参数错误")
response.Unauthorized(c, "未授权")
response.NotFound(c, "资源不存在")
response.ServerError(c, "服务器错误")
```

**响应格式**：

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

---

## 使用方法

### Go Module

在 `go.mod` 中添加依赖：

```go
require example.com/monorepo/packages/backend/common v0.0.0

replace example.com/monorepo/packages/backend/common => ../../packages/backend/common
```

### 完整示例

```go
package main

import (
    "fmt"
    "log"

    "example.com/monorepo/packages/backend/common/config"
    "example.com/monorepo/packages/backend/common/middleware"
    "example.com/monorepo/packages/backend/common/response"

    "github.com/gin-gonic/gin"
)

func main() {
    // 加载配置
    cfg := config.Load()

    // 设置运行模式
    gin.SetMode(cfg.Server.Mode)

    // 创建 Gin 引擎
    r := gin.New()
    r.Use(gin.Recovery())
    r.Use(middleware.Logger())
    r.Use(middleware.CORS())
    r.Use(middleware.RequestID())

    // 路由
    r.GET("/health", func(c *gin.Context) {
        response.Success(c, gin.H{"status": "ok"})
    })

    // 启动服务器
    addr := fmt.Sprintf("%s:%d", cfg.Server.Host, cfg.Server.Port)
    log.Printf("Server starting on %s", addr)
    r.Run(addr)
}
```

---

## 开发指南

### 添加新功能

1. 在 `common.go` 中添加函数
2. 确保函数具有通用性
3. 添加单元测试
4. 更新文档

### 代码规范

- **保持向后兼容**：避免破坏性变更
- **避免循环依赖**：不依赖 apps 目录下的代码
- **添加单元测试**：确保代码质量
- **编写文档注释**：导出函数必须有注释

### 目录结构

```
common/
├── common.go              # 公共函数（版本号）
├── go.mod                 # Go 模块定义
├── config/
│   └── config.go          # 配置管理
├── middleware/
│   └── middleware.go      # Gin 中间件
└── response/
    └── response.go        # 统一响应格式
```

---

## 相关文档

- [主项目 README](../../../README.md)
- [AI 上下文指南](../../../AGENTS.md)
- [Go Server 文档](../../../apps/go-server/README.md)
- [Go API 文档](../../../apps/go-api/README.md)
