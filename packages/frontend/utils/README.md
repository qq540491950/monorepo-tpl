# @frontend/utils

共享工具函数库。

---

## 目录

- [使用方法](#使用方法)
- [开发指南](#开发指南)
- [代码规范](#代码规范)

---

## 使用方法

### 引用工具函数

```js
import { formatDate, debounce } from '@frontend/utils'

// 使用日期格式化
const date = formatDate(new Date(), 'YYYY-MM-DD')

// 使用防抖函数
const handleSearch = debounce((keyword) => {
  console.log('搜索:', keyword)
}, 300)
```

### 可用函数

当前 `index.js` 为空，可根据项目需要添加工具函数。

---

## 开发指南

### 添加工具函数

在 `index.js` 中导出：

```js
// index.js

/**
 * 格式化日期
 * @param {Date|string|number} date - 日期
 * @param {string} format - 格式模板
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
  const d = new Date(date)

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 防抖函数
 * @param {Function} fn - 要防抖的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export function debounce(fn, delay = 300) {
  let timer = null
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

/**
 * 节流函数
 * @param {Function} fn - 要节流的函数
 * @param {number} interval - 间隔时间（毫秒）
 * @returns {Function} 节流后的函数
 */
export function throttle(fn, interval = 300) {
  let lastTime = 0
  return function (...args) {
    const now = Date.now()
    if (now - lastTime >= interval) {
      fn.apply(this, args)
      lastTime = now
    }
  }
}

/**
 * 深拷贝
 * @param {*} obj - 要拷贝的对象
 * @returns {*} 拷贝后的对象
 */
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item))
  }

  const cloned = {}
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key])
    }
  }
  return cloned
}
```

### 扩展目录结构

如果函数较多，可按类型分文件：

```
utils/
├── index.js          # 导出入口
├── date.js           # 日期相关
├── string.js         # 字符串相关
├── object.js         # 对象相关
├── function.js       # 函数相关
└── validate.js       # 验证相关
```

然后在 `index.js` 中统一导出：

```js
// index.js
export * from './date'
export * from './string'
export * from './object'
export * from './function'
export * from './validate'
```

---

## 代码规范

### 函数原则

1. **保持纯粹**：避免副作用
2. **单一职责**：一个函数只做一件事
3. **可测试性**：易于编写单元测试

### 注释规范

使用 JSDoc 注释：

```js
/**
 * 函数说明
 * @param {Type} paramName - 参数说明
 * @returns {Type} 返回值说明
 * @example
 * const result = functionName(arg)
 */
export function functionName(paramName) {
  // ...
}
```

### TypeScript 支持

如需类型支持，可添加 `index.d.ts`：

```ts
// index.d.ts
export function formatDate(date: Date | string | number, format?: string): string
export function debounce<T extends (...args: any[]) => any>(fn: T, delay?: number): T
export function throttle<T extends (...args: any[]) => any>(fn: T, interval?: number): T
export function deepClone<T>(obj: T): T
```

---

## 相关文档

- [主项目 README](../../../README.md)
- [AI 上下文指南](../../../AGENTS.md)
- [Vue Web 文档](../../../apps/vue-web/README.md)
- [Vue Admin 文档](../../../apps/vue-admin/README.md)
