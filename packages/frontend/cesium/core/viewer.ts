import * as Cesium from 'cesium'
import { DEFAULT_VIEWER_OPTIONS } from './constants'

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
 * 设置 Cesium Ion 访问令牌
 * @param token - Cesium Ion token
 */
export function setIonToken(token: string): void {
  Cesium.Ion.defaultAccessToken = token
}

/**
 * 检查 Viewer 是否有效且未销毁
 * @param viewer - Cesium Viewer 实例
 * @returns 是否有效
 */
export function isViewerReady(viewer: Cesium.Viewer | null): viewer is Cesium.Viewer {
  return viewer !== null && !viewer.isDestroyed()
}

/**
 * 创建 Cesium Viewer 实例
 * @param container - 容器元素或选择器
 * @param options - 配置选项
 * @returns Cesium Viewer 实例
 */
export function createViewer(
  container: string | HTMLElement,
  options: CesiumViewerOptions = {}
): Cesium.Viewer {
  const { ionToken, viewerOptions } = options

  // 设置 Ion token
  if (ionToken) {
    setIonToken(ionToken)
  }

  // 合并默认配置
  const mergedOptions: Cesium.Viewer.ConstructorOptions = {
    ...DEFAULT_VIEWER_OPTIONS,
    ...viewerOptions
  }

  // 创建 Viewer
  const viewer = new Cesium.Viewer(container, mergedOptions)

  return viewer
}

/**
 * 销毁 Viewer 实例并清理资源
 * @param viewer - Cesium Viewer 实例
 */
export function destroyViewer(viewer: Cesium.Viewer | null): void {
  if (isViewerReady(viewer)) {
    viewer.destroy()
  }
}

/**
 * 调整 Viewer 大小以适应容器
 * @param viewer - Cesium Viewer 实例
 */
export function resizeViewer(viewer: Cesium.Viewer | null): void {
  if (isViewerReady(viewer)) {
    viewer.resize()
  }
}
