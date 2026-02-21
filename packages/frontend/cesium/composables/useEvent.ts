import { onScopeDispose, type ShallowRef } from 'vue'
import type * as Cesium from 'cesium'
import { CesiumViewer } from '../core/CesiumViewer'
import { CesiumEvent } from '../core/CesiumEvent'
import type { ClickEvent, MouseMoveEvent, PickResult, LngLatHeight, Unsubscribe } from '../types'

/**
 * useEvent - 轻量级 Cesium 事件管理钩子
 *
 * 返回 CesiumEvent 实例的方法代理，不做响应式包装。
 * 零响应式开销，适合高性能场景。
 *
 * @example
 * ```ts
 * const { viewer } = useViewer()
 *
 * // 等待 viewer 就绪后使用
 * const event = useEvent(viewer)
 *
 * // 监听点击事件
 * const unsubscribe = event.onClick((e) => {
 *   console.log('点击位置:', e.lngLat)
 *   console.log('拾取对象:', e.pickedObject)
 * })
 *
 * // 取消监听
 * unsubscribe()
 *
 * // 手动拾取
 * const result = event.pick(screenPosition)
 * ```
 *
 * @param viewerRef - CesiumViewer 实例引用
 * @returns 事件方法代理对象
 */
export function useEvent(viewerRef: ShallowRef<CesiumViewer | null>) {
  /**
   * 获取 CesiumEvent 实例
   */
  let _eventInstance: CesiumEvent | null = null

  const getEvent = (): CesiumEvent | null => {
    if (!viewerRef.value) return null
    if (!_eventInstance) {
      _eventInstance = new CesiumEvent(viewerRef.value)
    }
    return _eventInstance
  }

  // 清理
  onScopeDispose(() => {
    _eventInstance?.destroy()
    _eventInstance = null
  })

  return {
    // ============================================================
    // 鼠标事件
    // ============================================================

    /**
     * 监听点击事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onClick: (callback: (event: ClickEvent) => void): Unsubscribe => {
      return getEvent()?.onClick(callback) ?? (() => {})
    },

    /**
     * 监听双击事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onDoubleClick: (callback: (event: ClickEvent) => void): Unsubscribe => {
      return getEvent()?.onDoubleClick(callback) ?? (() => {})
    },

    /**
     * 监听右键点击事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onRightClick: (callback: (event: ClickEvent) => void): Unsubscribe => {
      return getEvent()?.onRightClick(callback) ?? (() => {})
    },

    /**
     * 监听鼠标移动事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onMouseMove: (callback: (event: MouseMoveEvent) => void): Unsubscribe => {
      return getEvent()?.onMouseMove(callback) ?? (() => {})
    },

    /**
     * 监听鼠标按下事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onMouseDown: (callback: (event: ClickEvent) => void): Unsubscribe => {
      return getEvent()?.onMouseDown(callback) ?? (() => {})
    },

    /**
     * 监听鼠标抬起事件
     * @param callback - 回调函数
     * @returns 取消监听函数
     */
    onMouseUp: (callback: (event: ClickEvent) => void): Unsubscribe => {
      return getEvent()?.onMouseUp(callback) ?? (() => {})
    },

    /**
     * 监听滚轮事件
     * @param callback - 回调函数，参数为滚轮方向 (1: 向外, -1: 向内)
     * @returns 取消监听函数
     */
    onWheel: (callback: (direction: number) => void): Unsubscribe => {
      return getEvent()?.onWheel(callback) ?? (() => {})
    },

    // ============================================================
    // 拾取方法
    // ============================================================

    /**
     * 拾取屏幕位置的对象
     * @param position - 屏幕坐标
     * @returns 拾取结果
     */
    pick: (position: Cesium.Cartesian2): PickResult | undefined => {
      return getEvent()?.pick(position)
    },

    /**
     * 穿透拾取 (获取穿透的所有对象)
     * @param position - 屏幕坐标
     * @param limit - 最大拾取数量
     * @returns 拾取结果数组
     */
    drillPick: (position: Cesium.Cartesian2, limit?: number): PickResult[] => {
      return getEvent()?.drillPick(position, limit) ?? []
    },

    // ============================================================
    // 坐标转换
    // ============================================================

    /**
     * 屏幕坐标转经纬度
     * @param position - 屏幕坐标
     * @returns 经纬度高程
     */
    screenToLngLat: (position: Cesium.Cartesian2): LngLatHeight | undefined => {
      return getEvent()?.screenToLngLat(position)
    },

    /**
     * 屏幕坐标转世界坐标
     * @param position - 屏幕坐标
     * @returns 世界坐标
     */
    screenToCartesian: (position: Cesium.Cartesian2): Cesium.Cartesian3 | undefined => {
      return getEvent()?.screenToCartesian(position)
    },

    /**
     * 销毁事件处理器
     */
    destroy: (): void => {
      getEvent()?.destroy()
    },

    /**
     * 获取原生 CesiumEvent 实例
     * 用于需要直接访问 CesiumEvent 所有方法的场景
     */
    get instance(): CesiumEvent | null {
      return getEvent()
    }
  }
}

// 类型导出
export type { ClickEvent, MouseMoveEvent, PickResult, LngLatHeight, Unsubscribe }
