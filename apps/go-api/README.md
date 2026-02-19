# go-api

Go API 服务，基于 Gin 框架。

## 端口

- 默认端口：`8081`

## 开发

```bash
cd apps/go-api
go run main.go
```

## 构建

```bash
go build -o api
```

## API 端点

| 方法 | 路径         | 说明     |
| ---- | ------------ | -------- |
| GET  | `/health`    | 健康检查 |
| GET  | `/api/hello` | 测试端点 |

## Go Module

```go
module example.com/monorepo/apps/go-api

go 1.25.1

require github.com/gin-gonic/gin v1.11.0
```
