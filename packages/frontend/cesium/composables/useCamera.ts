import { onScopeDispose, type ShallowRef } from 'vue'
import { CesiumViewer } from '../core/CesiumViewer'
import { CesiumCamera } from '../core/CesiumCamera'
import type { CameraPosition, CameraOrientation, CameraTarget, Unsubscribe } from '../types'

/**
 * useCamera - 轻量级 Cesium 相机管理钩子
 *
 * 返回 CesiumCamera 实例的方法代理，不做响应式包装。
 * 零响应式开销，适合高性能场景。
 *
 * @example
 * ```ts
 * const { viewer } = useViewer()
 *
 * // 等待 viewer 就绪后使用
 * const camera = useCamera(viewer)
 *
 * // 调用方法 - 零响应式开销
 * const pos = camera.getPosition()
 * await camera.flyTo({ longitude: 116.4, latitude: 39.9, height: 1000 })
 *
 * // 事件监听
 * camera.onChanged(() => {
 *   console.log('相机移动了')
 * })
 * ```
 *
 * @param viewerRef - CesiumViewer 实例引用
 * @returns 相机方法代理对象
 */
export function useCamera(viewerRef: ShallowRef<CesiumViewer | null>) {
  /**
   * 获取 CesiumCamera 实例
   * 每次调用都会创建新实例，所以缓存
   */
  let _cameraInstance: CesiumCamera | null = null

  const getCamera = (): CesiumCamera | null => {
    if (!viewerRef.value) return null
    if (!_cameraInstance) {
      _cameraInstance = new CesiumCamera(viewerRef.value)
    }
    return _cameraInstance
  }

  // 清理
  onScopeDispose(() => {
    _cameraInstance = null
  })

  return {
    /**
     * 获取当前相机位置
     * @returns 相机位置
     */
    getPosition: (): CameraPosition | undefined => {
      return getCamera()?.getPosition()
    },

    /**
     * 获取当前相机姿态
     * @returns 相机姿态
     */
    getOrientation: (): CameraOrientation | undefined => {
      return getCamera()?.getOrientation()
    },

    /**
     * 飞行到指定位置
     * @param target - 目标位置
     * @param duration - 飞行时间 (毫秒)
     */
    flyTo: (target: CameraTarget, duration?: number): Promise<void> => {
      return getCamera()?.flyTo(target, duration) ?? Promise.resolve()
    },

    /**
     * 设置视角 (无动画)
     * @param target - 目标位置
     */
    setView: (target: CameraTarget): void => {
      getCamera()?.setView(target)
    },

    /**
     * 放大
     * @param amount - 缩放量
     */
    zoomIn: (amount?: number): void => {
      getCamera()?.zoomIn(amount)
    },

    /**
     * 缩小
     * @param amount - 缩放量
     */
    zoomOut: (amount?: number): void => {
      getCamera()?.zoomOut(amount)
    },

    /**
     * 看向指定点
     * @param target - 目标位置
     */
    lookAt: (target: CameraPosition): void => {
      getCamera()?.lookAt(target)
    },

    /**
     * 重置视角
     */
    resetView: (): void => {
      getCamera()?.resetView()
    },

    /**
     * 监听相机变化
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onChanged: (callback: () => void): Unsubscribe => {
      return getCamera()?.onChanged(callback) ?? (() => {})
    },

    /**
     * 监听相机移动开始
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onMoveStart: (callback: () => void): Unsubscribe => {
      return getCamera()?.onMoveStart(callback) ?? (() => {})
    },

    /**
     * 监听相机移动结束
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onMoveEnd: (callback: () => void): Unsubscribe => {
      return getCamera()?.onMoveEnd(callback) ?? (() => {})
    },

    /**
     * 获取原生 CesiumCamera 实例
     * 用于需要直接访问 CesiumCamera 所有方法的场景
     */
    get instance(): CesiumCamera | null {
      return getCamera()
    }
  }
}

// 类型导出
export type { CameraPosition, CameraOrientation, CameraTarget, Unsubscribe }
