module example.com/monorepo/packages/backend/common

go 1.25.1

// 共享依赖 - 如果 backend 需要 gin，从这里引入
// require github.com/gin-gonic/gin v1.10.0
