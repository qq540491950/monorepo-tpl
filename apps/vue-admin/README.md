# vue-admin

管理后台应用，基于 Vue 3 + Vite + Element Plus。

## 技术栈

- Vue 3.5+
- Vite 7+
- Pinia 状态管理
- Vue Router 路由
- Element Plus UI 组件库

## 开发

```bash
# 在项目根目录运行
npm run dev:admin
```

访问 http://localhost:5174

## 构建

```bash
npm run build:admin
```

输出目录：`dist/`

## API 代理

开发环境下 `/api` 请求代理到 `http://localhost:8081`

## 目录结构

```
src/
├── assets/          # 静态资源
├── components/      # 组件
├── router/          # 路由配置
├── stores/          # Pinia 状态管理
├── views/           # 页面视图
├── App.vue          # 根组件
└── main.js          # 入口文件
```

## 依赖说明

- `sass` - 在根目录统一管理
- `@frontend/ui` - 统一主题样式
- `@frontend/utils` - 共享工具函数
