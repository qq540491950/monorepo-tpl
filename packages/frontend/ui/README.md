# @frontend/ui

Element Plus 统一主题样式包，通过 CSS 变量覆盖默认样式。

## 依赖

- `element-plus` (peerDependency)
- `sass` (根目录统一管理)

## 目录结构

```
packages/frontend/ui/
├── package.json
└── styles/
    ├── index.scss        # 样式入口
    ├── _variables.scss   # CSS 变量覆盖
    └── theme.scss        # 自定义样式
```

## 使用方法

### 1. 项目安装 element-plus

```bash
npm install element-plus @element-plus/icons-vue
```

### 2. 在 main.js 中引入

```js
import { createApp } from 'vue'

// Element Plus
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'

// 统一主题样式覆盖
import '@frontend/ui'

const app = createApp(App)
app.use(ElementPlus, { locale: zhCn })
```

### 3. 使用图标

```vue
<script setup>
import { Edit, Delete } from '@element-plus/icons-vue'
</script>

<template>
  <el-button :icon="Edit">编辑</el-button>
</template>
```

## 主题定制

修改 `styles/_variables.scss` 统一调整所有项目的主题：

```scss
:root {
  --el-color-primary: #409eff;
  --el-font-size-base: 14px;
}
```

## 原理

通过 CSS 变量覆盖 Element Plus 默认样式，无需重新编译，性能更好。
