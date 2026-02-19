# ========================================
# Gin 后台服务 Makefile
# ========================================

.PHONY: all build run test clean fmt lint help

# 变量
APP_NAME := go-server
MAIN_PATH := ./cmd/server
BUILD_DIR := ./bin

# Go 相关
GOCMD := go
GOBUILD := $(GOCMD) build
GOCLEAN := $(GOCMD) clean
GOTEST := $(GOCMD) test
GOGET := $(GOCMD) get
GOMOD := $(GOCMD) mod
GOFMT := gofmt
GOLINT := golangci-lint

# 默认目标
all: clean build

# 构建应用
build:
	@echo "Building $(APP_NAME)..."
	@mkdir -p $(BUILD_DIR)
	$(GOBUILD) -o $(BUILD_DIR)/$(APP_NAME) $(MAIN_PATH)

# 运行应用
run:
	@echo "Running $(APP_NAME)..."
	$(GOCMD) run $(MAIN_PATH)

# 测试
test:
	@echo "Running tests..."
	$(GOTEST) -v -race -cover ./...

# 清理
clean:
	@echo "Cleaning..."
	$(GOCLEAN)
	@rm -rf $(BUILD_DIR)
	@rm -rf data/*.db

# 格式化代码
fmt:
	@echo "Formatting code..."
	$(GOFMT) -w -s .

# 代码检查
lint:
	@echo "Linting..."
	$(GOLINT) run ./...

# 整理依赖
tidy:
	@echo "Tidying dependencies..."
	$(GOMOD) tidy

# 下载依赖
deps:
	@echo "Downloading dependencies..."
	$(GOMOD) download

# 开发模式（热重载需要 air）
dev:
	@which air > /dev/null || go install github.com/air-verse/air@latest
	air

# 帮助
help:
	@echo "Available targets:"
	@echo "  make build    - Build the application"
	@echo "  make run      - Run the application"
	@echo "  make test     - Run tests"
	@echo "  make clean    - Clean build artifacts"
	@echo "  make fmt      - Format code"
	@echo "  make lint     - Run linter"
	@echo "  make tidy     - Tidy dependencies"
	@echo "  make deps     - Download dependencies"
	@echo "  make dev      - Run in development mode with hot reload"
