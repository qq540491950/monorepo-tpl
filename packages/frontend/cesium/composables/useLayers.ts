import { ref, watch, type Ref, type ShallowRef } from 'vue'
import { tryOnScopeDispose } from '@vueuse/core'
import * as Cesium from 'cesium'
import { isViewerReady } from '../core/viewer'

/**
 * 图层信息
 */
export interface LayerInfo {
  id: string
  name: string
  show: boolean
  alpha: number
}

/**
 * useLayers 配置选项
 */
export interface UseLayersOptions {
  /** Viewer 引用 */
  viewer: ShallowRef<Cesium.Viewer | null>
}

/**
 * useLayers 返回值
 */
export interface UseLayersReturn {
  /** 影像图层列表 */
  imageryLayers: Ref<LayerInfo[]>
  /** 是否启用地形 */
  terrainEnabled: Ref<boolean>
  /** 添加影像图层 */
  addImageryLayer: (
    url: string,
    options?: Partial<Cesium.UrlTemplateImageryProvider.ConstructorOptions>
  ) => Cesium.ImageryLayer | null
  /** 移除影像图层 */
  removeImageryLayer: (layer: Cesium.ImageryLayer) => void
  /** 移除所有影像图层 */
  removeAllImageryLayers: () => void
  /** 设置图层透明度 */
  setLayerAlpha: (layer: Cesium.ImageryLayer, alpha: number) => void
  /** 显示/隐藏图层 */
  setLayerVisibility: (layer: Cesium.ImageryLayer, show: boolean) => void
  /** 启用地形 */
  enableTerrain: () => Promise<void>
  /** 禁用地形 */
  disableTerrain: () => void
}

/**
 * 图层管理 Composable
 * @param options - 配置选项
 * @returns 图层相关状态和方法
 */
export function useLayers(options: UseLayersOptions): UseLayersReturn {
  const { viewer } = options

  const imageryLayers = ref<LayerInfo[]>([])
  const terrainEnabled = ref(false)

  /**
   * 更新图层列表
   */
  const updateLayerList = (): void => {
    if (!isViewerReady(viewer.value)) return

    const layers = viewer.value.imageryLayers
    imageryLayers.value = layers.toArray().map((layer, index) => ({
      id: `layer-${index}`,
      name: (layer as any).name || `图层 ${index + 1}`,
      show: layer.show,
      alpha: layer.alpha
    }))
  }

  /**
   * 添加影像图层
   */
  const addImageryLayer = (
    url: string,
    imageryOptions: Partial<Cesium.UrlTemplateImageryProvider.ConstructorOptions> = {}
  ): Cesium.ImageryLayer | null => {
    if (!isViewerReady(viewer.value)) return null

    const provider = new Cesium.UrlTemplateImageryProvider({
      url,
      maximumLevel: 18,
      ...imageryOptions
    })

    const layer = viewer.value.imageryLayers.addImageryProvider(provider)
    updateLayerList()

    return layer
  }

  /**
   * 移除影像图层
   */
  const removeImageryLayer = (layer: Cesium.ImageryLayer): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.imageryLayers.remove(layer)
    updateLayerList()
  }

  /**
   * 移除所有影像图层
   */
  const removeAllImageryLayers = (): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.imageryLayers.removeAll()
    updateLayerList()
  }

  /**
   * 设置图层透明度
   */
  const setLayerAlpha = (layer: Cesium.ImageryLayer, alpha: number): void => {
    layer.alpha = Math.max(0, Math.min(1, alpha))
    updateLayerList()
  }

  /**
   * 显示/隐藏图层
   */
  const setLayerVisibility = (layer: Cesium.ImageryLayer, show: boolean): void => {
    layer.show = show
    updateLayerList()
  }

  /**
   * 启用地形
   */
  const enableTerrain = async (): Promise<void> => {
    if (!isViewerReady(viewer.value)) return

    try {
      const terrainProvider = await Cesium.createWorldTerrainAsync()
      viewer.value.terrainProvider = terrainProvider
      terrainEnabled.value = true
    } catch (error) {
      console.error('Failed to enable terrain:', error)
    }
  }

  /**
   * 禁用地形
   */
  const disableTerrain = (): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.terrainProvider = new Cesium.EllipsoidTerrainProvider()
    terrainEnabled.value = false
  }

  // 监�� viewer 变化
  watch(
    viewer,
    (newViewer) => {
      if (isViewerReady(newViewer)) {
        updateLayerList()
      }
    },
    { immediate: true }
  )

  // 清理
  tryOnScopeDispose(() => {
    imageryLayers.value = []
  })

  return {
    imageryLayers,
    terrainEnabled,
    addImageryLayer,
    removeImageryLayer,
    removeAllImageryLayers,
    setLayerAlpha,
    setLayerVisibility,
    enableTerrain,
    disableTerrain
  }
}
