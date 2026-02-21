// ========================================
// 路由配置
// ========================================

package router

import (
	"example.com/monorepo/apps/go-server/internal/handler"
	"example.com/monorepo/packages/backend/common/middleware"

	"github.com/gin-gonic/gin"
)

// Router 路由器
type Router struct {
	engine        *gin.Engine
	userHandler   *handler.UserHandler
	healthHandler *handler.HealthHandler
}

// NewRouter 创建路由器
func NewRouter(engine *gin.Engine, userHandler *handler.UserHandler, healthHandler *handler.HealthHandler) *Router {
	return &Router{
		engine:        engine,
		userHandler:   userHandler,
		healthHandler: healthHandler,
	}
}

// Setup 设置路由
func (r *Router) Setup() {
	// 全局中间件
	r.engine.Use(middleware.RequestID())
	r.engine.Use(middleware.Logger())
	r.engine.Use(middleware.Recovery())
	r.engine.Use(middleware.CORS())

	// 健康检查
	r.engine.GET("/health", r.healthHandler.Health)
	r.engine.GET("/ready", r.healthHandler.Ready)

	// API v1
	v1 := r.engine.Group("/api/v1")
	{
		// 用户路由
		users := v1.Group("/users")
		{
			users.POST("/register", r.userHandler.Register)
			users.POST("/login", r.userHandler.Login)
			users.GET("", r.userHandler.ListUsers)
			users.GET("/:id", r.userHandler.GetProfile)
			users.PUT("/:id", r.userHandler.UpdateProfile)
			users.DELETE("/:id", r.userHandler.DeleteUser)
		}
	}
}
