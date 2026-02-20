# @frontend/cesium

CesiumJS Vue 响应式封装工具包，供 `vue-web` 和 `vue-admin` 应用共享使用。

## 安装

```bash
# 在应用目录下安装
npm install @frontend/cesium
```

**Peer Dependencies**：

- `cesium`: ^1.123.0
- `vue`: ^3.5.0
- `@vueuse/core`: ^13.0.0

## 快速开始

### 基础用法

```vue
<script setup>
import { ref } from 'vue'
import { useViewer, useCamera, useLayers, useEvents } from '@frontend/cesium'

const container = ref()
const ionToken = import.meta.env.VITE_CESIUM_ION_TOKEN

// 创建 Viewer
const { viewer, isReady, error } = useViewer(container, { ionToken })

// 相机控制
const { flyTo, zoomIn, zoomOut, position, orientation } = useCamera({ viewer })

// 图层管理
const { addImageryLayer, enableTerrain, imageryLayers } = useLayers({ viewer })

// 事件处理
const { onClick, pick } = useEvents({ viewer })

// 点击事件
onClick((event) => {
  console.log('Clicked:', event.cartesian)
})

// 初始化后飞到指定位置
watch(isReady, (ready) => {
  if (ready) {
    flyTo(116.3, 39.9, 1000000) // 飞到北京
  }
})
</script>

<template>
  <div ref="container" class="cesium-container"></div>
</template>

<style scoped>
.cesium-container {
  width: 100%;
  height: 100vh;
}
</style>
```

## API 参考

### Core 模块

#### `createViewer(container, options)`

创建 Cesium Viewer 实例。

```typescript
import { createViewer } from '@frontend/cesium/core'

const viewer = createViewer('#cesium-container', {
  ionToken: 'your_token',
  viewerOptions: {
    animation: false,
    timeline: false
  }
})
```

#### `destroyViewer(viewer)`

销毁 Viewer 实例并清理资源。

#### `setIonToken(token)`

设置 Cesium Ion 访问令牌。

#### `isViewerReady(viewer)`

检查 Viewer 是否有效且未销毁。

#### 常量

```typescript
import {
  DEFAULT_VIEWER_OPTIONS, // 默认 Viewer 配置
  DEFAULT_CAMERA_POSITION, // 默认相机位置 (中国中心)
  IMAGERY_PROVIDERS, // 影像提供商配置
  TERRAIN_PROVIDERS // 地形提供商配置
} from '@frontend/cesium/core'
```

### Composables

#### `useViewer(containerRef, options)`

响应式 Viewer 管理。

```typescript
const {
  viewer, // ShallowRef<Cesium.Viewer | null>
  isReady, // Ref<boolean>
  error, // Ref<Error | null>
  init, // 手动初始化
  destroy, // 手动销毁
  resize // 调整大小
} = useViewer(containerRef, {
  ionToken: 'your_token',
  immediate: true, // 立即初始化
  viewerOptions: {}
})
```

#### `useCamera(options)`

相机控制。

```typescript
const {
  position, // Ref<CameraPosition> - 相机位置
  orientation, // Ref<CameraOrientation> - 相机姿态
  flyTo, // (lon, lat, height, duration?) => Promise<void>
  setView, // (lon, lat, height, heading?, pitch?) => void
  zoomIn, // (amount?) => void
  zoomOut, // (amount?) => void
  lookAt, // (lon, lat, height) => void
  resetView // () => void
} = useCamera({ viewer })
```

#### `useLayers(options)`

图层管理。

```typescript
const {
  imageryLayers, // Ref<LayerInfo[]>
  terrainEnabled, // Ref<boolean>
  addImageryLayer, // (url, options?) => ImageryLayer | null
  removeImageryLayer, // (layer) => void
  removeAllImageryLayers, // () => void
  setLayerAlpha, // (layer, alpha) => void
  setLayerVisibility, // (layer, show) => void
  enableTerrain, // () => Promise<void>
  disableTerrain // () => void
} = useLayers({ viewer })
```

#### `useEvents(options)`

事件处理。

```typescript
const {
  onClick, // (callback) => () => void
  onDoubleClick, // (callback) => () => void
  onMouseMove, // (callback) => () => void
  onCameraChanged, // (callback) => () => void
  pick, // (position) => unknown
  pickPosition, // (position) => Cartesian3 | undefined
  drillPick // (position, limit?) => unknown[]
} = useEvents({ viewer })
```

### Utils

#### 坐标转换 (`utils/coordinate`)

```typescript
import {
  cartesianToLngLat, // 笛卡尔坐标 -> 经纬度
  lngLatToCartesian, // 经纬度 -> 笛卡尔坐标
  screenToCartesian, // 屏幕坐标 -> 笛卡尔坐标
  screenToLngLat, // 屏幕坐标 -> 经纬度
  calculateDistance, // 计算两点距离 (米)
  calculateTotalDistance, // 计算折线总长度
  calculateBearing, // 计算方位角
  getDestinationPoint, // 根据起点、方位角、距离计算终点
  formatLngLat // 格式化经纬度字符串
} from '@frontend/cesium/utils'
```

#### 颜色处理 (`utils/color`)

```typescript
import {
  hexToColor, // Hex -> Cesium.Color
  rgbaToColor, // RGBA -> Cesium.Color
  colorToHex, // Cesium.Color -> Hex
  colorToRgba, // Cesium.Color -> CSS rgba
  randomColor, // 随机颜色
  blendColors, // 混合两个颜色
  adjustBrightness, // 调整亮度
  setAlpha, // 设置透明度
  COLORS // 颜色预设
} from '@frontend/cesium/utils'
```

## 目录结构

```
packages/frontend/cesium/
├── index.ts                    # 主入口
├── core/
│   ├── index.ts
│   ├── viewer.ts               # Viewer 创建/销毁
│   └── constants.ts            # 常量定义
├── composables/
│   ├── index.ts
│   ├── useViewer.ts            # Viewer 响应式封装
│   ├── useCamera.ts            # 相机控制
│   ├── useLayers.ts            # 图层管理
│   └── useEvents.ts            # 事件处理
├── utils/
│   ├── index.ts
│   ├── coordinate.ts           # 坐标转换
│   └── color.ts                # 颜色处理
└── types/
    └── index.d.ts              # 类型定义
```

## 注意事项

1. **Cesium Ion Token**：需要在应用层配置，不要硬编码在工具包
2. **静态资源**：应用构建后约增加 100MB，后期可考虑 CDN 方案
3. **版本锁定**：生产环境建议锁定 cesium 版本，避免 API 变更
4. **内存管理**：组件卸载时会自动销毁 Viewer，也可手动调用 `destroy()`

## 相关文档

- [主项目 README](../../README.md)
- [Vue Web 文档](../../apps/vue-web/README.md)
- [Vue Admin 文档](../../apps/vue-admin/README.md)
- [CesiumJS 官方文档](https://cesium.com/learn/cesiumjs/)
