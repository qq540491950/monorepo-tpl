// ========================================
// 健康检查处理器
// ========================================

package handler

import (
	"example.com/monorepo/packages/backend/common/response"

	"github.com/gin-gonic/gin"
)

// HealthHandler 健康检查处理器
type HealthHandler struct{}

// NewHealthHandler 创建健康检查处理器
func NewHealthHandler() *HealthHandler {
	return &HealthHandler{}
}

// Health 健康检查
func (h *HealthHandler) Health(c *gin.Context) {
	response.Success(c, gin.H{
		"status":  "ok",
		"message": "service is healthy",
	})
}

// Ready 就绪检查
func (h *HealthHandler) Ready(c *gin.Context) {
	// 这里可以添加数据库、Redis 等的连接检查
	response.Success(c, gin.H{
		"status":  "ok",
		"message": "service is ready",
	})
}
