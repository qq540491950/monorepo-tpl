# apps/go-server

Go 服务器应用

## 运行

```bash
# 开发模式
go run main.go

# 构建
go build -o server

# 运行编译后的二进制
./server
```

## API 端点

- `GET /health` - 健康检查
- `GET /api/hello` - 测试端点
