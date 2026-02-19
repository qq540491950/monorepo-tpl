# @frontend/utils

共享工具函数库。

## 使用

```js
import { someUtil } from '@frontend/utils'
```

## 添加工具函数

在 `index.js` 中导出：

```js
// index.js
export function formatDate(date) {
  // ...
}

export function debounce(fn, delay) {
  // ...
}
```

## 注意

- 保持函数纯粹，避免副作用
- 添加 JSDoc 注释
- 同步更新类型定义（如使用 TypeScript）
