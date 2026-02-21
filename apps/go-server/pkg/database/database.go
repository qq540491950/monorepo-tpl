// ========================================
// 数据库连接管理
// 支持 MySQL、SQLite、Redis、NATS
// ========================================

package database

import (
	"context"
	"fmt"
	"log"
	"time"

	"example.com/monorepo/packages/backend/common/config"

	"github.com/nats-io/nats.go"
	"github.com/redis/go-redis/v9"
	"gorm.io/driver/mysql"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// DB 数据库连接管理器
type DB struct {
	MySQL  *gorm.DB
	SQLite *gorm.DB
	Redis  *redis.Client
	NATS   *nats.Conn
}

// New 创建数据库连接管理器
func New(cfg *config.Config) (*DB, error) {
	db := &DB{}
	var err error

	// 初始化 MySQL（如果配置为 MySQL）
	if cfg.Database.Driver == "mysql" {
		db.MySQL, err = initMySQL(cfg)
		if err != nil {
			return nil, fmt.Errorf("init mysql: %w", err)
		}
	}

	// 初始化 SQLite（如果配置为 SQLite）
	if cfg.Database.Driver == "sqlite" {
		db.SQLite, err = initSQLite(cfg)
		if err != nil {
			return nil, fmt.Errorf("init sqlite: %w", err)
		}
	}

	// 初始化 Redis
	if cfg.Redis.Enabled {
		db.Redis, err = initRedis(cfg)
		if err != nil {
			return nil, fmt.Errorf("init redis: %w", err)
		}
	}

	// 初始化 NATS
	if cfg.NATS.Enabled {
		db.NATS, err = initNATS(cfg)
		if err != nil {
			return nil, fmt.Errorf("init nats: %w", err)
		}
	}

	return db, nil
}

// initMySQL 初始化 MySQL 连接
func initMySQL(cfg *config.Config) (*gorm.DB, error) {
	gormConfig := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	}

	db, err := gorm.Open(mysql.Open(cfg.Database.DSN()), gormConfig)
	if err != nil {
		return nil, fmt.Errorf("connect to mysql: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("get sql db: %w", err)
	}

	// 连接池配置
	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(100)
	sqlDB.SetConnMaxLifetime(time.Hour)

	log.Println("MySQL connected successfully")
	return db, nil
}

// initSQLite 初始化 SQLite 连接
func initSQLite(cfg *config.Config) (*gorm.DB, error) {
	gormConfig := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	}

	db, err := gorm.Open(sqlite.Open(cfg.Database.SQLiteDSN()), gormConfig)
	if err != nil {
		return nil, fmt.Errorf("connect to sqlite: %w", err)
	}

	log.Println("SQLite connected successfully")
	return db, nil
}

// initRedis 初始化 Redis 连接
func initRedis(cfg *config.Config) (*redis.Client, error) {
	client := redis.NewClient(&redis.Options{
		Addr:     cfg.Redis.Addr(),
		Password: cfg.Redis.Password,
		DB:       cfg.Redis.DB,
	})

	// 测试连接
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := client.Ping(ctx).Err(); err != nil {
		return nil, fmt.Errorf("ping redis: %w", err)
	}

	log.Println("Redis connected successfully")
	return client, nil
}

// initNATS 初始化 NATS 连接
func initNATS(cfg *config.Config) (*nats.Conn, error) {
	nc, err := nats.Connect(cfg.NATS.URL,
		nats.ReconnectWait(2*time.Second),
		nats.MaxReconnects(5),
		nats.DisconnectErrHandler(func(nc *nats.Conn, err error) {
			log.Printf("NATS disconnected: %v", err)
		}),
		nats.ReconnectHandler(func(nc *nats.Conn) {
			log.Printf("NATS reconnected to %s", nc.ConnectedUrl())
		}),
	)
	if err != nil {
		return nil, fmt.Errorf("connect to nats: %w", err)
	}

	log.Println("NATS connected successfully")
	return nc, nil
}

// Close 关闭所有数据库连接
func (db *DB) Close() error {
	if db.MySQL != nil {
		if sqlDB, err := db.MySQL.DB(); err == nil {
			sqlDB.Close()
		}
	}
	if db.SQLite != nil {
		if sqlDB, err := db.SQLite.DB(); err == nil {
			sqlDB.Close()
		}
	}
	if db.Redis != nil {
		db.Redis.Close()
	}
	if db.NATS != nil {
		db.NATS.Close()
	}
	return nil
}

// GetDB 获取当前配置的主数据库
func (db *DB) GetDB(driver string) *gorm.DB {
	if driver == "mysql" {
		return db.MySQL
	}
	return db.SQLite
}
