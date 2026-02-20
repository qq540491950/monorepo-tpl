import { ref, shallowRef, onMounted, onUnmounted, watch, type Ref, type ShallowRef } from 'vue'
import { tryOnScopeDispose } from '@vueuse/core'
import * as Cesium from 'cesium'
import {
  createViewer,
  destroyViewer,
  isViewerReady,
  resizeViewer,
  type CesiumViewerOptions
} from '../core/viewer'

/**
 * useViewer 配置选项
 */
export interface UseViewerOptions extends Omit<CesiumViewerOptions, 'container'> {
  /** 是否立即初始化 (默认 true) */
  immediate?: boolean
  /** Cesium Viewer 构造选项 */
  viewerOptions?: Cesium.Viewer.ConstructorOptions
}

/**
 * useViewer 返回值
 */
export interface UseViewerReturn {
  /** Cesium Viewer 实例 (使用 ShallowRef 避免深度响应) */
  viewer: ShallowRef<Cesium.Viewer | null>
  /** 是否初始化完成 */
  isReady: Ref<boolean>
  /** 错误信息 */
  error: Ref<Error | null>
  /** 手动初始化 */
  init: () => void
  /** 手动销毁 */
  destroy: () => void
  /** 调整大小 */
  resize: () => void
}

/**
 * Cesium Viewer 响应式封装
 * @param containerRef - 容器元素引用
 * @param options - 配置选项
 * @returns Viewer 相关响应式状态和方法
 */
export function useViewer(
  containerRef: Ref<HTMLElement | undefined | null>,
  options: UseViewerOptions = {}
): UseViewerReturn {
  const { immediate = true, ionToken, viewerOptions } = options

  const viewer = shallowRef<Cesium.Viewer | null>(null)
  const isReady = ref(false)
  const error = ref<Error | null>(null)

  /**
   * 初始化 Viewer
   */
  const init = (): void => {
    try {
      if (!containerRef.value) {
        throw new Error('Container element not found')
      }

      if (isViewerReady(viewer.value)) {
        console.warn('Viewer already initialized')
        return
      }

      viewer.value = createViewer(containerRef.value, {
        ionToken,
        viewerOptions
      })

      isReady.value = true
      error.value = null
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      isReady.value = false
    }
  }

  /**
   * 销毁 Viewer
   */
  const destroy = (): void => {
    destroyViewer(viewer.value)
    viewer.value = null
    isReady.value = false
    error.value = null
  }

  /**
   * 调整 Viewer 大小
   */
  const resize = (): void => {
    resizeViewer(viewer.value)
  }

  // 监听容器变化
  watch(containerRef, (newContainer, oldContainer) => {
    if (oldContainer && isViewerReady(viewer.value)) {
      destroy()
    }
    if (newContainer && immediate) {
      init()
    }
  })

  // 组件挂载时初始化
  onMounted(() => {
    if (immediate && containerRef.value && !isReady.value) {
      init()
    }
  })

  // 组件卸载时销毁
  onUnmounted(() => {
    destroy()
  })

  // 使用 @vueuse/core 的 tryOnScopeDispose 确保清理
  tryOnScopeDispose(() => {
    destroy()
  })

  return {
    viewer,
    isReady,
    error,
    init,
    destroy,
    resize
  }
}
