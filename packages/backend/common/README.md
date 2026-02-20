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

| 文件        | 说明     |
| ----------- | -------- |
| `common.go` | 公共函数 |

### 扩展模块（可按需添加）

| 模块          | 说明         |
| ------------- | ------------ |
| `config/`     | 配置管理     |
| `logger/`     | 日志工具     |
| `middleware/` | Gin 中间件   |
| `response/`   | 统一响应格式 |
| `utils/`      | 通用工具函数 |

---

## 使用方法

### Go Module

```go
module example.com/monorepo/packages/backend

go 1.25.1
```

### 引用共享包

在 Go Server 或 Go API 中引用：

```go
import "example.com/monorepo/packages/backend/common"
```

### 示例

```go
package main

import (
    "fmt"
    "example.com/monorepo/packages/backend/common"
)

func main() {
    // 使用公共函数
    result := common.SomeFunction()
    fmt.Println(result)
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

### 目录扩展

如需添加更多模块，可创建子目录：

```
common/
├── common.go          # 公共函数
├── config/
│   └── config.go      # 配置管理
├── logger/
│   └── logger.go      # 日志工具
├── middleware/
│   └── cors.go        # CORS 中间件
├── response/
│   └── response.go    # 统一响应
└── utils/
    ├── string.go      # 字符串工具
    └── time.go        # 时间工具
```

---

## 相关文档

- [主项目 README](../../../README.md)
- [AI 上下文指南](../../../AGENTS.md)
- [Go Server 文档](../../../apps/go-server/README.md)
- [Go API 文档](../../../apps/go-api/README.md)
