import { shallowRef, onScopeDispose, type ShallowRef } from 'vue'
import { CesiumViewer } from '../core/CesiumViewer'
import type { ViewerOptions } from '../types'

/**
 * useViewer - 轻量级 Cesium Viewer 管理钩子
 *
 * 仅负责管理 Viewer 实例的生命周期，不做响应式包装。
 * 使用 shallowRef 避免对 Cesium 对象的深度响应式追踪。
 *
 * @example
 * ```ts
 * // 基础用法
 * const { viewer, init, destroy, isReady } = useViewer()
 *
 * // 在组件挂载后初始化
 * onMounted(() => {
 *   init('container', { ionToken: 'your-token' })
 * })
 *
 * // 监听 ready 状态
 * watch(isReady, (ready) => {
 *   if (ready) {
 *     console.log('Viewer 已就绪')
 *   }
 * })
 * ```
 *
 * @param options - 可选的全局配置
 * @returns Viewer 管理对象
 */
export function useViewer(options?: ViewerOptions) {
  /**
   * Viewer 实例引用 (浅响应式)
   * 仅追踪引用变化，不追踪内部属性
   */
  const viewer = shallowRef<CesiumViewer | null>(null)

  /**
   * 是否已就绪
   */
  const isReady = shallowRef(false)

  /**
   * 错误信息
   */
  const error = shallowRef<Error | null>(null)

  /**
   * 初始化 Viewer
   * @param container - 容器元素或选择器
   * @param localOptions - 局部配置 (会与全局配置合并)
   */
  const init = async (
    container: string | HTMLElement,
    localOptions?: ViewerOptions
  ): Promise<void> => {
    // 如果已有实例，先销毁
    if (viewer.value) {
      destroy()
    }

    try {
      error.value = null

      // 创建实例
      const instance = new CesiumViewer(container, {
        ...options,
        ...localOptions
      })

      // 初始化
      await instance.initialize()

      viewer.value = instance
      isReady.value = true
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      isReady.value = false
      throw e
    }
  }

  /**
   * 销毁 Viewer
   */
  const destroy = (): void => {
    if (viewer.value) {
      viewer.value.destroy()
      viewer.value = null
      isReady.value = false
      error.value = null
    }
  }

  /**
   * 调整 Viewer 大小
   */
  const resize = (): void => {
    viewer.value?.resize()
  }

  // 组件卸载时自动清理
  onScopeDispose(() => {
    destroy()
  })

  return {
    /** Viewer 实例 (浅响应式) */
    viewer,
    /** 是否已就绪 */
    isReady,
    /** 错误信息 */
    error,
    /** 初始化 Viewer */
    init,
    /** 销毁 Viewer */
    destroy,
    /** 调整大小 */
    resize
  }
}

/**
 * useViewerInstance - 从现有 Viewer 引用获取辅助方法
 *
 * 用于在已创建 Viewer 实例后获取辅助方法
 *
 * @param viewerRef - Viewer 实例引用
 * @returns Viewer 辅助方法
 */
export function useViewerInstance(viewerRef: ShallowRef<CesiumViewer | null>) {
  return {
    /** 获取原生 Cesium Viewer */
    get nativeViewer() {
      return viewerRef.value?.viewer ?? null
    },

    /** 检查是否就绪 */
    get isReady() {
      return viewerRef.value?.isReady ?? false
    },

    /** 调整大小 */
    resize: () => viewerRef.value?.resize(),

    /** 销毁 */
    destroy: () => viewerRef.value?.destroy(),

    /** 监听事件 */
    on: (event: Parameters<CesiumViewer['on']>[0], callback: Parameters<CesiumViewer['on']>[1]) => {
      return viewerRef.value?.on(event, callback) ?? (() => {})
    }
  }
}

// 类型导出
export type { ViewerOptions }
