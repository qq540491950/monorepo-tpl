# backend/common

共享的后端工具包和通用组件。

## 模块

| 模块          | 说明         |
| ------------- | ------------ |
| `config/`     | 配置管理     |
| `logger/`     | 日志工具     |
| `middleware/` | Gin 中间件   |
| `response/`   | 统一响应格式 |
| `utils/`      | 通用工具函数 |

## 使用

```go
import "example.com/monorepo/packages/backend/common"
```

## Go Module

```go
module example.com/monorepo/packages/backend/common

go 1.25.1
```

## 注意

- 保持向后兼容
- 避免循环依赖
- 添加单元测试
