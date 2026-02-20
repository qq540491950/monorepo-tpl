# Go API

简单的 Go API 服务，基于 Gin 框架。

---

## 目录

- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [开发指南](#开发指南)
- [API 端点](#api-端点)
- [配置说明](#配置说明)

---

## 技术栈

| 技术 | 版本    | 说明      |
| ---- | ------- | --------- |
| Go   | 1.25.1+ | 编程语言  |
| Gin  | v1.11.0 | HTTP 框架 |

---

## 快速开始

### 运行服务

```bash
# 在项目根目录
cd apps/go-api
go run main.go

# 或从根目录运行
cd apps/go-api && go run main.go
```

服务启动在 `http://localhost:8081`

### 构建二进制

```bash
go build -o api
./api
```

---

## 开发指南

### 项目结构

```
go-api/
├── main.go        # 入口文件
├── go.mod         # Go 模块定义
├── go.sum         # 依赖锁定
└── README.md      # 本文档
```

### Go Module

```go
module example.com/monorepo/apps/go-api

go 1.25.1

require github.com/gin-gonic/gin v1.11.0
```

### 引用共享包

```go
import "example.com/monorepo/packages/backend/common"
```

---

## API 端点

| 方法 | 路径         | 说明     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

### 示例请求

```bash
# 健康检查
curl http://localhost:8081/health

# 测试端点
curl http://localhost:8081/api/hello
```

---

## 配置说明

| 变量          | 说明     | 默认值  |
| ------------- | -------- | ------- |
| `SERVER_PORT` | 服务端口 | `8081`  |
| `GIN_MODE`    | 运行模式 | `debug` |

---

## 相关文档

- [主项目 README](../../README.md)
- [AI 上下文指南](../../AGENTS.md)
- [Go Server 文档](../go-server/README.md)
- [共享包文档](../../packages/backend/common/README.md)
