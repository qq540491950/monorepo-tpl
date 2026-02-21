// ========================================
// Gin 后台服务模板
// 支持 MySQL、SQLite、Redis、NATS
// ========================================

package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"example.com/monorepo/apps/go-server/internal/handler"
	"example.com/monorepo/apps/go-server/internal/model"
	"example.com/monorepo/apps/go-server/internal/repository"
	"example.com/monorepo/apps/go-server/internal/router"
	"example.com/monorepo/apps/go-server/internal/service"
	"example.com/monorepo/apps/go-server/pkg/database"
	"example.com/monorepo/packages/backend/common/config"

	"github.com/gin-gonic/gin"
)

func main() {
	// 加载配置
	cfg := config.Load()

	// 设置运行模式
	gin.SetMode(cfg.Server.Mode)

	// 初始化数据库
	db, err := database.New(cfg)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	// 自动迁移
	if err := autoMigrate(db, cfg.Database.Driver); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// 初始化依赖
	userRepo := repository.NewUserRepository(db.GetDB(cfg.Database.Driver))
	userService := service.NewUserService(userRepo)
	userHandler := handler.NewUserHandler(userService)
	healthHandler := handler.NewHealthHandler()

	// 创建 Gin 引擎
	engine := gin.New()

	// 设置路由
	r := router.NewRouter(engine, userHandler, healthHandler)
	r.Setup()

	// 创建 HTTP 服务器
	srv := &http.Server{
		Addr:         fmt.Sprintf("%s:%d", cfg.Server.Host, cfg.Server.Port),
		Handler:      engine,
		ReadTimeout:  cfg.Server.ReadTimeout,
		WriteTimeout: cfg.Server.WriteTimeout,
		IdleTimeout:  cfg.Server.IdleTimeout,
	}

	// 启动服务器（非阻塞）
	go func() {
		log.Printf("Server starting on %s", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// 优雅关闭
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	log.Println("Server exited")
}

// autoMigrate 自动迁移数据库
func autoMigrate(db *database.DB, driver string) error {
	gormDB := db.GetDB(driver)
	if gormDB == nil {
		return nil
	}

	return gormDB.AutoMigrate(
		&model.User{},
	)
}
