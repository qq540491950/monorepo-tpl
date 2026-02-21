import { onScopeDispose, type ShallowRef } from 'vue'
import type * as Cesium from 'cesium'
import { CesiumViewer } from '../core/CesiumViewer'
import { CesiumLayer } from '../core/CesiumLayer'
import type { ImageryLayerOptions, LayerInfo, TerrainProviderType, Unsubscribe } from '../types'

/**
 * useLayer - 轻量级 Cesium 图层管理钩子
 *
 * 返回 CesiumLayer 实例的方法代理，不做响应式包装。
 * 零响应式开销，适合高性能场景。
 *
 * @example
 * ```ts
 * const { viewer } = useViewer()
 *
 * // 等待 viewer 就绪后使用
 * const layer = useLayer(viewer)
 *
 * // 添加天地图影像
 * layer.addTiandituImagery('your-token', 'img')
 *
 * // 添加自定义图层
 * layer.addImageryLayer('https://tile.example.com/{z}/{x}/{y}.png', { name: '自定义' })
 *
 * // 启用地形
 * await layer.enableTerrain()
 *
 * // 获取所有图层
 * const layers = layer.getImageryLayers()
 * ```
 *
 * @param viewerRef - CesiumViewer 实例引用
 * @returns 图层方法代理对象
 */
export function useLayer(viewerRef: ShallowRef<CesiumViewer | null>) {
  /**
   * 获取 CesiumLayer 实例
   */
  let _layerInstance: CesiumLayer | null = null

  const getLayer = (): CesiumLayer | null => {
    if (!viewerRef.value) return null
    if (!_layerInstance) {
      _layerInstance = new CesiumLayer(viewerRef.value)
    }
    return _layerInstance
  }

  // 清理
  onScopeDispose(() => {
    _layerInstance = null
  })

  return {
    // ============================================================
    // 影像图层操作
    // ============================================================

    /**
     * 添加影像图层
     * @param url - 图层 URL 模板
     * @param options - 图层配置
     * @returns 影像图层实例
     */
    addImageryLayer: (url: string, options?: ImageryLayerOptions): Cesium.ImageryLayer | null => {
      return getLayer()?.addImageryLayer(url, options) ?? null
    },

    /**
     * 移除影像图层
     * @param layer - 影像图层实例
     * @param destroy - 是否销毁图层
     */
    removeImageryLayer: (layer: Cesium.ImageryLayer, destroy?: boolean): void => {
      getLayer()?.removeImageryLayer(layer, destroy)
    },

    /**
     * 移除所有影像图层
     * @param destroy - 是否销毁图层
     */
    removeAllImageryLayers: (destroy?: boolean): void => {
      getLayer()?.removeAllImageryLayers(destroy)
    },

    /**
     * 设置图层透明度
     * @param layer - 影像图层实例
     * @param alpha - 透明度 (0-1)
     */
    setLayerAlpha: (layer: Cesium.ImageryLayer, alpha: number): void => {
      getLayer()?.setLayerAlpha(layer, alpha)
    },

    /**
     * 设置图层可见性
     * @param layer - 影像图层实例
     * @param show - 是否显示
     */
    setLayerVisible: (layer: Cesium.ImageryLayer, show: boolean): void => {
      getLayer()?.setLayerVisible(layer, show)
    },

    /**
     * 获取所有影像图层信息
     * @returns 图层信息数组
     */
    getImageryLayers: (): LayerInfo[] => {
      return getLayer()?.getImageryLayers() ?? []
    },

    /**
     * 获取影像图层数量
     * @returns 图层数量
     */
    getImageryLayerCount: (): number => {
      return getLayer()?.getImageryLayerCount() ?? 0
    },

    // ============================================================
    // 预设影像提供商
    // ============================================================

    /**
     * 添加天地图影像图层
     * @param token - 天地图 token
     * @param type - 图层类型
     */
    addTiandituImagery: (
      token: string,
      type?: 'img' | 'vec'
    ): Cesium.ImageryLayer | null => {
      return getLayer()?.addTiandituImagery(token, type) ?? null
    },

    /**
     * 添加 OpenStreetMap 影像图层
     */
    addOSMImagery: (): Cesium.ImageryLayer | null => {
      return getLayer()?.addOSMImagery() ?? null
    },

    /**
     * 添加高德影像图层
     * @param type - 图层类型
     */
    addAmapImagery: (type?: 'img' | 'vec'): Cesium.ImageryLayer | null => {
      return getLayer()?.addAmapImagery(type) ?? null
    },

    // ============================================================
    // 地形管理
    // ============================================================

    /**
     * 启用地形
     * @param type - 地形提供商类型
     * @param options - 额外选项
     */
    enableTerrain: (
      type?: TerrainProviderType,
      options?: {
        url?: string
        requestVertexNormals?: boolean
        requestWaterMask?: boolean
      }
    ): Promise<void> => {
      return getLayer()?.enableTerrain(type, options) ?? Promise.resolve()
    },

    /**
     * 禁用地形
     */
    disableTerrain: (): void => {
      getLayer()?.disableTerrain()
    },

    /**
     * 检查是否启用了地形
     * @returns 是否启用地形
     */
    isTerrainEnabled: (): boolean => {
      return getLayer()?.isTerrainEnabled() ?? false
    },

    // ============================================================
    // 图层事件
    // ============================================================

    /**
     * 监听图层添加事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onLayerAdded: (callback: (layer: Cesium.ImageryLayer) => void): Unsubscribe => {
      return getLayer()?.onLayerAdded(callback) ?? (() => {})
    },

    /**
     * 监听图层移除事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onLayerRemoved: (callback: (layer: Cesium.ImageryLayer) => void): Unsubscribe => {
      return getLayer()?.onLayerRemoved(callback) ?? (() => {})
    },

    /**
     * 监听图层移动事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onLayerMoved: (callback: (layer: Cesium.ImageryLayer, newIndex: number) => void): Unsubscribe => {
      return getLayer()?.onLayerMoved(callback) ?? (() => {})
    },

    /**
     * 获取原生 CesiumLayer 实例
     * 用于需要直接访问 CesiumLayer 所有方法的场景
     */
    get instance(): CesiumLayer | null {
      return getLayer()
    }
  }
}

// 类型导出
export type { ImageryLayerOptions, LayerInfo, TerrainProviderType, Unsubscribe }
