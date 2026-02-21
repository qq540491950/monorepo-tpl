// ============================================================
// @frontend/cesium - CesiumJS 面向对象封装
// ============================================================
//
// 提供两种调用方式：
// 1. 类实例方式 - new CesiumViewer() 纯 TS，零响应式开销
// 2. Hooks 方式 - useViewer() 轻量级 Vue Composable
//
// 核心原则：
// - 所有核心逻辑封装在纯 TypeScript 类中
// - Hooks 仅返回类实例方法代理，不做响应式包装
// - 响应式适配器按需使用，避免性能问题
// ============================================================

// 核心类 (纯 TypeScript，无 Vue 依赖)
export {
  CesiumViewer,
  CesiumCamera,
  CesiumLayer,
  CesiumEvent
} from './core'

// 常量
export {
  DEFAULT_VIEWER_OPTIONS,
  DEFAULT_CAMERA_POSITION,
  IMAGERY_PROVIDERS,
  TERRAIN_PROVIDERS
} from './core'

// 轻量级 Hooks (零响应式开销)
export {
  useViewer,
  useViewerInstance,
  useCamera,
  useLayer,
  useEvent
} from './composables'

// 响应式适配器 (按需使用)
export {
  useReactiveCameraPosition,
  useReactiveCamera
} from './composables'

// 工具函数
export * from './utils'

// 类型导出
export type {
  // 基础类型
  LngLatHeight,
  CameraPosition,
  CameraOrientation,
  CameraTarget,
  Unsubscribe,

  // Viewer 类型
  ViewerOptions,
  ViewerEventType,
  ViewerEventCallback,

  // 图层类型
  ImageryLayerOptions,
  LayerInfo,
  TerrainProviderType,

  // 事件类型
  ClickEvent,
  MouseMoveEvent,
  PickResult,

  // Cesium 类型
  Cesium
} from './types'
