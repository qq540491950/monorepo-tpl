import * as Cesium from 'cesium'
import { CesiumViewer } from './CesiumViewer'
import type { ImageryLayerOptions, LayerInfo, TerrainProviderType, Unsubscribe } from '../types'
import { IMAGERY_PROVIDERS } from './constants'

/**
 * CesiumLayer - Cesium 图层管理的面向对象封装
 *
 * 提供影像图层和地形的增删改查功能。
 * 不依赖 Vue 响应式系统，避免性能问题。
 *
 * @example
 * ```ts
 * const viewer = new CesiumViewer('container')
 * await viewer.initialize()
 *
 * const layer = new CesiumLayer(viewer)
 *
 * // 添加天地图影像
 * layer.addTiandituImagery('your-token', 'img')
 *
 * // 添加自定义影像图层
 * layer.addImageryLayer('https://tile.example.com/{z}/{x}/{y}.png', { name: '自定义图层' })
 *
 * // 启用地形
 * await layer.enableTerrain()
 *
 * // 获取所有图层信息
 * const layers = layer.getImageryLayers()
 * ```
 */
export class CesiumLayer {
  /** 关联的 CesiumViewer 实例 */
  private readonly _viewer: CesiumViewer

  /** 自定义图层 ID 计数器 */
  private _layerIdCounter = 0

  /** 图层名称映射 */
  private readonly _layerNames: Map<Cesium.ImageryLayer, string> = new Map()

  /**
   * 创建 CesiumLayer 实例
   * @param viewer - CesiumViewer 实例
   */
  constructor(viewer: CesiumViewer) {
    this._viewer = viewer
  }

  // ============================================================
  // 影像图层 - 基础操作
  // ============================================================

  /**
   * 添加影像图层
   * @param url - 图层 URL 模板
   * @param options - 图层配置
   * @returns 影像图层实例
   */
  addImageryLayer(url: string, options: ImageryLayerOptions = {}): Cesium.ImageryLayer | null {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) {
      console.warn('CesiumLayer: Viewer 未初始化')
      return null
    }

    try {
      const provider = new Cesium.UrlTemplateImageryProvider({
        url,
        minimumLevel: options.minimumLevel ?? 0,
        maximumLevel: options.maximumLevel ?? 18
      })

      const layer = imageryLayers.addImageryProvider(provider)

      // 设置属性
      if (options.alpha !== undefined) {
        layer.alpha = options.alpha
      }
      if (options.show !== undefined) {
        layer.show = options.show
      }

      // 记录图层名称
      const layerId = `layer_${++this._layerIdCounter}`
      const layerName = options.name ?? layerId
      this._layerNames.set(layer, layerName)

      return layer
    } catch (error) {
      console.error('CesiumLayer: 添加影像图层失败', error)
      return null
    }
  }

  /**
   * 移除影像图层
   * @param layer - 影像图层实例
   * @param destroy - 是否销毁图层，默认 true
   */
  removeImageryLayer(layer: Cesium.ImageryLayer, destroy = true): void {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) return

    imageryLayers.remove(layer, destroy)
    this._layerNames.delete(layer)
  }

  /**
   * 移除所有影像图层
   * @param destroy - 是否销毁图层，默认 true
   */
  removeAllImageryLayers(destroy = true): void {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) return

    imageryLayers.removeAll(destroy)
    this._layerNames.clear()
  }

  /**
   * 设置图层透明度
   * @param layer - 影像图层实例
   * @param alpha - 透明度 (0-1)
   */
  setLayerAlpha(layer: Cesium.ImageryLayer, alpha: number): void {
    layer.alpha = Math.max(0, Math.min(1, alpha))
  }

  /**
   * 设置图层可见性
   * @param layer - 影像图层实例
   * @param show - 是否显示
   */
  setLayerVisible(layer: Cesium.ImageryLayer, show: boolean): void {
    layer.show = show
  }

  /**
   * 获取所有影像图层信息
   * @returns 图层信息数组
   */
  getImageryLayers(): LayerInfo[] {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) return []

    const layers: LayerInfo[] = []
    for (let i = 0; i < imageryLayers.length; i++) {
      const layer = imageryLayers.get(i)
      layers.push({
        id: `imagery_${i}`,
        name: this._layerNames.get(layer) ?? `图层 ${i}`,
        show: layer.show,
        alpha: layer.alpha
      })
    }
    return layers
  }

  /**
   * 获取影像图层数量
   * @returns 图层数量
   */
  getImageryLayerCount(): number {
    return this._viewer.imageryLayers?.length ?? 0
  }

  // ============================================================
  // 影像图层 - 预设提供商
  // ============================================================

  /**
   * 添加天地图影像图层
   * @param token - 天地图 token
   * @param type - 图层类型: 'img' 影像 | 'vec' 矢量
   * @returns 影像图层实例
   */
  addTiandituImagery(
    token: string,
    type: 'img' | 'vec' = 'img'
  ): Cesium.ImageryLayer | null {
    const providerKey = type === 'img' ? 'TIANDITU_IMG' : 'TIANDITU_VEC'
    const config = IMAGERY_PROVIDERS[providerKey]

    // 替换 URL 参数
    const url = config.url
      .replace('{tk}', token)
      .replace('{s}', String(Math.floor(Math.random() * 8)))

    return this.addImageryLayer(url, { name: config.name })
  }

  /**
   * 添加 OpenStreetMap 影像图层
   * @returns 影像图层实例
   */
  addOSMImagery(): Cesium.ImageryLayer | null {
    const config = IMAGERY_PROVIDERS.OSM
    return this.addImageryLayer(config.url, { name: config.name })
  }

  /**
   * 添加高德影像图层
   * @param type - 图层类型: 'img' 影像 | 'vec' 矢量
   * @returns 影像图层实例
   */
  addAmapImagery(type: 'img' | 'vec' = 'vec'): Cesium.ImageryLayer | null {
    const providerKey = type === 'img' ? 'AMAP_IMG' : 'AMAP_VEC'
    const config = IMAGERY_PROVIDERS[providerKey]

    // 替换 URL 参数
    const url = config.url.replace('{s}', String(Math.floor(Math.random() * 4)))

    return this.addImageryLayer(url, { name: config.name })
  }

  // ============================================================
  // 地形管理
  // ============================================================

  /**
   * 启用地形
   * @param type - 地形提供商类型，默认 'cesium-world'
   * @param options - 额外选项
   */
  async enableTerrain(
    type: TerrainProviderType = 'cesium-world',
    options?: { url?: string; requestVertexNormals?: boolean; requestWaterMask?: boolean }
  ): Promise<void> {
    const viewer = this._viewer.viewer
    if (!viewer) {
      throw new Error('CesiumLayer: Viewer 未初始化')
    }

    try {
      let terrainProvider: Cesium.TerrainProvider

      switch (type) {
        case 'cesium-world':
          terrainProvider = await Cesium.createWorldTerrainAsync({
            requestVertexNormals: options?.requestVertexNormals ?? true,
            requestWaterMask: options?.requestWaterMask ?? false
          })
          break

        case 'custom':
          if (!options?.url) {
            throw new Error('CesiumLayer: 自定义地形需要提供 URL')
          }
          terrainProvider = await Cesium.CesiumTerrainProvider.fromUrl(options.url, {
            requestVertexNormals: options?.requestVertexNormals ?? true,
            requestWaterMask: options?.requestWaterMask ?? false
          })
          break

        case 'none':
        default:
          // 无地形 (椭球面)
          terrainProvider = new Cesium.EllipsoidTerrainProvider()
          break
      }

      viewer.terrainProvider = terrainProvider
    } catch (error) {
      console.error('CesiumLayer: 启用地形失败', error)
      throw error
    }
  }

  /**
   * 禁用地形 (使用椭球面)
   */
  disableTerrain(): void {
    const viewer = this._viewer.viewer
    if (!viewer) return

    viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider()
  }

  /**
   * 检查是否启用了地形
   * @returns 是否启用地形
   */
  isTerrainEnabled(): boolean {
    const viewer = this._viewer.viewer
    if (!viewer) return false

    // 检查是否为 EllipsoidTerrainProvider
    return !(viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider)
  }

  // ============================================================
  // 图层事件
  // ============================================================

  /**
   * 监听图层添加事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onLayerAdded(callback: (layer: Cesium.ImageryLayer) => void): Unsubscribe {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) return () => {}

    const handler = (layer: Cesium.ImageryLayer) => callback(layer)
    imageryLayers.layerAdded.addEventListener(handler)
    return () => imageryLayers.layerAdded.removeEventListener(handler)
  }

  /**
   * 监听图层移除事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onLayerRemoved(callback: (layer: Cesium.ImageryLayer) => void): Unsubscribe {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) return () => {}

    const handler = (layer: Cesium.ImageryLayer) => callback(layer)
    imageryLayers.layerRemoved.addEventListener(handler)
    return () => imageryLayers.layerRemoved.removeEventListener(handler)
  }

  /**
   * 监听图层移动事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onLayerMoved(callback: (layer: Cesium.ImageryLayer, newIndex: number) => void): Unsubscribe {
    const imageryLayers = this._viewer.imageryLayers
    if (!imageryLayers) return () => {}

    const handler = (layer: Cesium.ImageryLayer, newIndex: number) => callback(layer, newIndex)
    imageryLayers.layerMoved.addEventListener(handler)
    return () => imageryLayers.layerMoved.removeEventListener(handler)
  }
}

// 默认导出
export default CesiumLayer
