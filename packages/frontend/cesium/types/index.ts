import type * as Cesium from 'cesium'

// ============================================================
// 基础类型
// ============================================================

/**
 * 经纬度高程坐标
 */
export interface LngLatHeight {
  /** 经度 (度) */
  longitude: number
  /** 纬度 (度) */
  latitude: number
  /** 高度 (米) */
  height: number
}

/**
 * 相机位置
 */
export interface CameraPosition extends LngLatHeight {}

/**
 * 相机姿态
 */
export interface CameraOrientation {
  /** 航向角 (度, 0-360) */
  heading: number
  /** 俯仰角 (度, -90 到 90) */
  pitch: number
  /** 翻滚角 (度) */
  roll: number
}

/**
 * 相机目标位置 (用于 flyTo/setView)
 */
export interface CameraTarget extends Partial<CameraOrientation> {
  /** 经度 (度) */
  longitude: number
  /** 纬度 (度) */
  latitude: number
  /** 高度 (米) */
  height: number
}

// ============================================================
// Viewer 相关类型
// ============================================================

/**
 * Cesium Viewer 配置选项
 */
export interface ViewerOptions {
  /** Cesium Ion 访问令牌 */
  ionToken?: string
  /** Cesium Viewer 构造选项 */
  viewerOptions?: Cesium.Viewer.ConstructorOptions
}

/**
 * Viewer 事件类型
 */
export type ViewerEventType = 'ready' | 'destroy' | 'error' | 'resize'

/**
 * Viewer 事件回调
 */
export type ViewerEventCallback<T = unknown> = (data: T) => void

// ============================================================
// 图层相关类型
// ============================================================

/**
 * 影像图层配置
 */
export interface ImageryLayerOptions {
  /** 图层名称 */
  name?: string
  /** 最小层级 */
  minimumLevel?: number
  /** 最大层级 */
  maximumLevel?: number
  /** 透明度 (0-1) */
  alpha?: number
  /** 是否显示 */
  show?: boolean
  /** 额外的 URL 参数 */
  [key: string]: unknown
}

/**
 * 图层信息
 */
export interface LayerInfo {
  /** 图层 ID */
  id: string
  /** 图层名称 */
  name: string
  /** 是否显示 */
  show: boolean
  /** 透明度 */
  alpha: number
}

/**
 * 地形提供商类型
 */
export type TerrainProviderType = 'cesium-world' | 'none' | 'custom'

// ============================================================
// 事件相关类型
// ============================================================

/**
 * 屏幕点击事件参数
 */
export interface ClickEvent {
  /** 屏幕坐标 */
  position: Cesium.Cartesian2
  /** 世界坐标 (笛卡尔坐标) */
  cartesian: Cesium.Cartesian3 | undefined
  /** 经纬度高程 */
  lngLat: LngLatHeight | undefined
  /** 拾取到的对象 */
  pickedObject: unknown
}

/**
 * 鼠标移动事件参数
 */
export interface MouseMoveEvent {
  /** 屏幕坐标 */
  position: Cesium.Cartesian2
  /** 世界坐标 (笛卡尔坐标) */
  cartesian: Cesium.Cartesian3 | undefined
  /** 经纬度高程 */
  lngLat: LngLatHeight | undefined
  /** 上一次的世界坐标 */
  previousCartesian: Cesium.Cartesian3 | undefined
}

/**
 * 拾取结果
 */
export interface PickResult {
  /** 原始拾取对象 */
  primitive: unknown
  /** 世界坐标 */
  cartesian: Cesium.Cartesian3 | undefined
  /** 经纬度高程 */
  lngLat: LngLatHeight | undefined
}

// ============================================================
// 事件监听器清理函数类型
// ============================================================

/**
 * 事件清理函数
 */
export type Unsubscribe = () => void

// ============================================================
// 导出 Cesium 类型以便使用
// ============================================================

export type { Cesium }
