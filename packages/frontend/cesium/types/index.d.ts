import type * as Cesium from 'cesium'

/**
 * Cesium Viewer 扩展选项
 */
export interface CesiumViewerOptions {
  /** Cesium Ion 访问令牌 */
  ionToken?: string
  /** 容器元素或选择器 */
  container?: string | HTMLElement
  /** Cesium Viewer 构造选项 */
  viewerOptions?: Cesium.Viewer.ConstructorOptions
}

/**
 * 相机位置
 */
export interface CameraPosition {
  /** 经度 */
  longitude: number
  /** 纬度 */
  latitude: number
  /** 高度 (米) */
  height: number
}

/**
 * 相机姿态
 */
export interface CameraOrientation {
  /** 航向角 (度) */
  heading: number
  /** 俯仰角 (度) */
  pitch: number
  /** 翻滚角 (度) */
  roll: number
}

/**
 * 经纬度高程坐标
 */
export interface LngLatHeight {
  /** 经度 */
  longitude: number
  /** 纬度 */
  latitude: number
  /** 高度 (米) */
  height: number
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
 * 点击事件参数
 */
export interface ClickEvent {
  /** 屏幕坐标 */
  position: Cesium.Cartesian2
  /** 世界坐标 */
  cartesian: Cesium.Cartesian3 | undefined
  /** 拾取的对象 */
  pickedObject: unknown
}

// 重新导出 Cesium 类型以便使用
export type { Cesium }
