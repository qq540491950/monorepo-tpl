// ========================================
// 用户服务 - 业务逻辑层
// ========================================

package service

import (
	"context"
	"errors"

	"example.com/monorepo/apps/go-server/internal/model"
	"example.com/monorepo/apps/go-server/internal/repository"

	"golang.org/x/crypto/bcrypt"
)

// 定义错误
var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrUserDisabled       = errors.New("user is disabled")
)

// UserService 用户服务接口
type UserService interface {
	Register(ctx context.Context, username, email, password string) (*model.User, error)
	Login(ctx context.Context, username, password string) (*model.User, error)
	GetByID(ctx context.Context, id uint) (*model.User, error)
	List(ctx context.Context, page, pageSize int) ([]model.User, int64, error)
	UpdateProfile(ctx context.Context, id uint, nickname, avatar string) error
	Delete(ctx context.Context, id uint) error
}

// userService 用户服务实现
type userService struct {
	repo repository.UserRepository
}

// NewUserService 创建用户服务
func NewUserService(repo repository.UserRepository) UserService {
	return &userService{repo: repo}
}

// Register 用户注册
func (s *userService) Register(ctx context.Context, username, email, password string) (*model.User, error) {
	// 检查用户名是否已存在
	if _, err := s.repo.GetByUsername(ctx, username); err == nil {
		return nil, repository.ErrUserExists
	}

	// 检查邮箱是否已存在
	if _, err := s.repo.GetByEmail(ctx, email); err == nil {
		return nil, repository.ErrUserExists
	}

	// 加密密码
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	user := &model.User{
		Username: username,
		Email:    email,
		Password: string(hashedPassword),
		Status:   1,
	}

	if err := s.repo.Create(ctx, user); err != nil {
		return nil, err
	}

	return user, nil
}

// Login 用户登录
func (s *userService) Login(ctx context.Context, username, password string) (*model.User, error) {
	user, err := s.repo.GetByUsername(ctx, username)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	// 检查用户状态
	if user.Status == 0 {
		return nil, ErrUserDisabled
	}

	// 验证密码
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return nil, ErrInvalidCredentials
	}

	return user, nil
}

// GetByID 根据 ID 获取用户
func (s *userService) GetByID(ctx context.Context, id uint) (*model.User, error) {
	return s.repo.GetByID(ctx, id)
}

// List 获取用户列表
func (s *userService) List(ctx context.Context, page, pageSize int) ([]model.User, int64, error) {
	return s.repo.List(ctx, page, pageSize)
}

// UpdateProfile 更新用户资料
func (s *userService) UpdateProfile(ctx context.Context, id uint, nickname, avatar string) error {
	user, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	user.Nickname = nickname
	user.Avatar = avatar

	return s.repo.Update(ctx, user)
}

// Delete 删除用户
func (s *userService) Delete(ctx context.Context, id uint) error {
	return s.repo.Delete(ctx, id)
}
