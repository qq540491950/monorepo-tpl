# @frontend/cesium

CesiumJS 面向对象封装工具包，提供**类实例**和 **Vue Hooks** 两种调用方式。

## 设计理念

### 性能优先

- **核心类纯 TypeScript 实现**：不依赖 Vue 响应式，避免 Cesium 对象被深度追踪导致的性能问题
- **Hooks 轻量级**：仅返回类实例方法代理，零响应式开销
- **响应式按需使用**：仅在需要 UI 同步时才使用响应式适配器

### 两种调用方式

| 方式             | 特点                     | 适用场景           |
| ---------------- | ------------------------ | ------------------ |
| **类实例**       | 纯 TS，零响应式开销      | 推荐：所有逻辑调用 |
| **Hooks**        | 轻量级，自动生命周期管理 | Vue 组件内使用     |
| **响应式适配器** | 触发 UI 更新             | 需要 UI 同步显示   |

## 安装

```bash
npm install @frontend/cesium
```

**Peer Dependencies**：

- `cesium`: ^1.123.0
- `vue`: ^3.5.0
- `@vueuse/core`: ^13.0.0

## 快速开始

### 方式 1：类实例（推荐）

```typescript
import { CesiumViewer, CesiumCamera, CesiumLayer } from '@frontend/cesium'

// 创建 Viewer
const viewer = new CesiumViewer('container', {
  ionToken: 'your-token'
})

// 初始化
await viewer.initialize()

// 相机控制
const camera = new CesiumCamera(viewer)
await camera.flyTo({ longitude: 116.4, latitude: 39.9, height: 1000 })

// 图层管理
const layer = new CesiumLayer(viewer)
layer.addTiandituImagery('your-tianditu-token', 'img')

// 事件监听
const unsubscribe = camera.onChanged(() => {
  console.log('相机移动了', camera.getPosition())
})

// 销毁
viewer.destroy()
```

### 方式 2：Vue Hooks

```vue
<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useViewer, useCamera, useLayer } from '@frontend/cesium'

const { viewer, init, isReady } = useViewer()
const camera = useCamera(viewer)
const layer = useLayer(viewer)

onMounted(async () => {
  await init('cesium-container', { ionToken: 'your-token' })
})

watch(isReady, async (ready) => {
  if (ready) {
    await camera.flyTo({ longitude: 116.4, latitude: 39.9, height: 1000000 })
    layer.addTiandituImagery('your-tianditu-token', 'img')
  }
})

// 点击事件
camera.onChanged(() => {
  const pos = camera.getPosition()
  console.log('当前位置:', pos)
})
</script>

<template>
  <div id="cesium-container" class="cesium-container"></div>
</template>

<style scoped>
.cesium-container {
  width: 100%;
  height: 100vh;
}
</style>
```

### 方式 3：响应式适配器（UI 同步）

仅当需要在 UI 中实时显示相机位置时使用：

```vue
<script setup lang="ts">
import { useViewer, useReactiveCameraPosition } from '@frontend/cesium'

const { viewer, init, isReady } = useViewer()
// 响应式相机位置 (自动节流，避免性能问题)
const position = useReactiveCameraPosition(viewer, { throttle: 100 })

onMounted(() => init('container', { ionToken: 'your-token' }))
</script>

<template>
  <div class="camera-info">
    经度: {{ position.longitude.toFixed(4) }} 纬度: {{ position.latitude.toFixed(4) }} 高度:
    {{ (position.height / 1000).toFixed(1) }} km
  </div>
</template>
```

## API 参考

### 核心类

#### CesiumViewer

Viewer 的面向对象封装。

```typescript
import { CesiumViewer } from '@frontend/cesium'

const viewer = new CesiumViewer(container, options?)

// 属性
viewer.viewer       // Cesium.Viewer | null
viewer.isReady      // boolean
viewer.scene        // Cesium.Scene | null
viewer.camera       // Cesium.Camera | null
viewer.entities     // Cesium.EntityCollection | null
viewer.dataSources  // Cesium.DataSourceCollection | null

// 方法
await viewer.initialize()  // 初始化
viewer.destroy()           // 销毁
viewer.resize()            // 调整大小
viewer.on('ready', callback)   // 监听事件
viewer.on('destroy', callback)
viewer.on('error', callback)

// 静态方法
CesiumViewer.setIonToken(token)     // 设置 Ion Token
CesiumViewer.isViewerReady(viewer)  // 检查是否有效
```

#### CesiumCamera

相机控制的面向对象封装。

```typescript
import { CesiumCamera } from '@frontend/cesium'

const camera = new CesiumCamera(viewer)

// 获取状态 (非响应式)
camera.getPosition()      // CameraPosition | undefined
camera.getOrientation()   // CameraOrientation | undefined
camera.getViewport()      // 视口范围

// 相机移动
await camera.flyTo(target, duration?)  // 飞行
camera.setView(target)                  // 直接设置
camera.zoomIn(amount?)                  // 放大
camera.zoomOut(amount?)                 // 缩小
camera.lookAt(target)                   // 看向
camera.resetView()                      // 重置

// 事件监听
camera.onChanged(callback)      // 相机变化
camera.onMoveStart(callback)    // 移动开始
camera.onMoveEnd(callback)      // 移动结束
```

#### CesiumLayer

图层管理的面向对象封装。

```typescript
import { CesiumLayer } from '@frontend/cesium'

const layer = new CesiumLayer(viewer)

// 影像图层
layer.addImageryLayer(url, options?)      // 添加图层
layer.removeImageryLayer(layer, destroy?) // 移除图层
layer.removeAllImageryLayers(destroy?)    // 移除所有
layer.setLayerAlpha(layer, alpha)         // 设置透明度
layer.setLayerVisible(layer, show)        // 显示/隐藏
layer.getImageryLayers()                  // 获取所有图层信息

// 预设提供商
layer.addTiandituImagery(token, type?)  // 天地图
layer.addOSMImagery()                    // OpenStreetMap
layer.addAmapImagery(type?)              // 高德

// 地形
await layer.enableTerrain(type?, options?)  // 启用地形
layer.disableTerrain()                      // 禁用地形
layer.isTerrainEnabled()                    // 检查状态
```

#### CesiumEvent

事件处理的面向对象封装。

```typescript
import { CesiumEvent } from '@frontend/cesium'

const event = new CesiumEvent(viewer)

// 鼠标事件
event.onClick(callback)       // 点击
event.onDoubleClick(callback) // 双击
event.onRightClick(callback)  // 右键
event.onMouseMove(callback)   // 移动
event.onMouseDown(callback)   // 按下
event.onMouseUp(callback)     // 抬起
event.onWheel(callback)       // 滚轮

// 拾取
event.pick(position)          // 拾取对象
event.drillPick(position, limit?)  // 穿透拾取
event.screenToLngLat(position)     // 屏幕坐标转经纬度
event.screenToCartesian(position)  // 屏幕坐标转世界坐标
```

### Vue Hooks

#### useViewer

轻量级 Viewer 管理钩子。

```typescript
const {
  viewer,    // ShallowRef<CesiumViewer | null>
  isReady,   // ShallowRef<boolean>
  error,     // ShallowRef<Error | null>
  init,      // (container, options?) => Promise<void>
  destroy,   // () => void
  resize     // () => void
} = useViewer(options?)
```

#### useCamera

轻量级相机钩子。

```typescript
const camera = useCamera(viewerRef)

camera.getPosition()      // 获取位置
camera.getOrientation()   // 获取姿态
await camera.flyTo(target, duration?)
camera.setView(target)
camera.zoomIn(amount?)
camera.zoomOut(amount?)
camera.onChanged(callback)
```

#### useLayer

轻量级图层钩子。

```typescript
const layer = useLayer(viewerRef)

layer.addImageryLayer(url, options?)
layer.addTiandituImagery(token, type?)
layer.addOSMImagery()
layer.addAmapImagery(type?)
layer.getImageryLayers()
await layer.enableTerrain()
```

#### useEvent

轻量级事件钩子。

```typescript
const event = useEvent(viewerRef)

event.onClick(callback)
event.onMouseMove(callback)
event.pick(position)
event.drillPick(position, limit?)
event.screenToLngLat(position)
```

### 响应式适配器

#### useReactiveCameraPosition

响应式相机位置（节流更新）。

```typescript
const position = useReactiveCameraPosition(viewerRef, {
  throttle: 100 // 更新间隔 (ms)
})

// position 是 Ref<CameraPosition>
```

#### useReactiveCamera

响应式相机位置和姿态。

```typescript
const { position, orientation } = useReactiveCamera(viewerRef, {
  throttle: 100
})
```

### 工具函数

```typescript
import {
  // 坐标转换
  cartesianToLngLat,
  lngLatToCartesian,
  screenToCartesian,
  screenToLngLat,
  calculateDistance,
  calculateBearing,

  // 颜色处理
  hexToColor,
  rgbaToColor,
  colorToHex,
  colorToRgba,
  randomColor,
  COLORS
} from '@frontend/cesium'
```

### 常量

```typescript
import {
  DEFAULT_VIEWER_OPTIONS, // 默认 Viewer 配置
  DEFAULT_CAMERA_POSITION, // 默认相机位置 (中国中心)
  IMAGERY_PROVIDERS, // 影像提供商配置
  TERRAIN_PROVIDERS // 地形提供商配置
} from '@frontend/cesium'
```

## 目录结构

```
packages/frontend/cesium/
├── index.ts                    # 主入口
├── core/                       # 核心类 (纯 TypeScript)
│   ├── index.ts
│   ├── CesiumViewer.ts         # Viewer 类
│   ├── CesiumCamera.ts         # 相机类
│   ├── CesiumLayer.ts          # 图层类
│   ├── CesiumEvent.ts          # 事件类
│   └── constants.ts            # 常量定义
├── composables/                # Vue Composables
│   ├── index.ts
│   ├── useViewer.ts            # Viewer 钩子
│   ├── useCamera.ts            # 相机钩子
│   ├── useLayer.ts             # 图层钩子
│   ├── useEvent.ts             # 事件钩子
│   └── useReactive.ts          # 响应式适配器
├── utils/                      # 工具函数
│   ├── index.ts
│   ├── coordinate.ts           # 坐标转换
│   └── color.ts                # 颜色处理
└── types/
    └── index.ts                # 类型定义
```

## 性能建议

1. **避免过度使用响应式**：Cesium 对象层级深，Vue 的深度响应式追踪会导致严重性能问题
2. **优先使用类实例**：所有核心逻辑调用应使用类实例方式
3. **响应式按需使用**：仅在需要 UI 同步时使用 `useReactive*` 适配器
4. **事件监听及时清理**：所有事件监听函数都返回清理函数，记得在适当时机调用

## 注意事项

1. **Cesium Ion Token**：需要在应用层配置，不要硬编码
2. **静态资源**：应用构建后约增加 100MB，后期可考虑 CDN 方案
3. **版本锁定**：生产环境建议锁定 cesium 版本
4. **内存管理**：组件卸载时会自动销毁 Viewer，也可手动调用 `destroy()`

## 相关文档

- [主项目 README](../../README.md)
- [CesiumJS 官方文档](https://cesium.com/learn/cesiumjs/)
