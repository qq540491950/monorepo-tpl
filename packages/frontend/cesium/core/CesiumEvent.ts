import * as Cesium from 'cesium'
import { CesiumViewer } from './CesiumViewer'
import type {
  ClickEvent,
  MouseMoveEvent,
  PickResult,
  LngLatHeight,
  Unsubscribe
} from '../types'
import { cartesianToLngLat } from '../utils/coordinate'

/**
 * CesiumEvent - Cesium 交互事件的面向对象封装
 *
 * 提供鼠标点击、移动、拾取等交互事件处理。
 * 不依赖 Vue 响应式系统，避免性能问题。
 *
 * @example
 * ```ts
 * const viewer = new CesiumViewer('container')
 * await viewer.initialize()
 *
 * const event = new CesiumEvent(viewer)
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
 */
export class CesiumEvent {
  /** 关联的 CesiumViewer 实例 */
  private readonly _viewer: CesiumViewer

  /** 屏幕空间事件处理器 */
  private _handler: Cesium.ScreenSpaceEventHandler | null = null

  /** 已注册的事件监听器 */
  private readonly _registeredListeners: Set<Unsubscribe> = new Set()

  /**
   * 创建 CesiumEvent 实例
   * @param viewer - CesiumViewer 实例
   */
  constructor(viewer: CesiumViewer) {
    this._viewer = viewer
  }

  // ============================================================
  // 初始化与销毁
  // ============================================================

  /**
   * 获取或创建 ScreenSpaceEventHandler
   */
  private _getHandler(): Cesium.ScreenSpaceEventHandler | null {
    const scene = this._viewer.scene
    if (!scene) return null

    if (!this._handler || this._handler.isDestroyed()) {
      this._handler = new Cesium.ScreenSpaceEventHandler(scene.canvas)
    }

    return this._handler
  }

  /**
   * 销毁事件处理器
   */
  destroy(): void {
    if (this._handler && !this._handler.isDestroyed()) {
      this._handler.destroy()
    }
    this._handler = null

    // 清理所有已注册的监听器
    this._registeredListeners.forEach(unsubscribe => unsubscribe())
    this._registeredListeners.clear()
  }

  // ============================================================
  // 鼠标事件
  // ============================================================

  /**
   * 监听点击事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onClick(callback: (event: ClickEvent) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    const action = (event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const clickEvent = this._createClickEvent(event.position)
      callback(clickEvent)
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.LEFT_CLICK)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  /**
   * 监听双击事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onDoubleClick(callback: (event: ClickEvent) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    const action = (event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const clickEvent = this._createClickEvent(event.position)
      callback(clickEvent)
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  /**
   * 监听右键点击事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onRightClick(callback: (event: ClickEvent) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    const action = (event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const clickEvent = this._createClickEvent(event.position)
      callback(clickEvent)
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.RIGHT_CLICK)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.RIGHT_CLICK)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  /**
   * 监听鼠标移动事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onMouseMove(callback: (event: MouseMoveEvent) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    let previousCartesian: Cesium.Cartesian3 | undefined

    const action = (movement: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
      const cartesian = this._pickPosition(movement.endPosition)
      let lngLat: LngLatHeight | undefined

      if (cartesian) {
        lngLat = cartesianToLngLat(cartesian)
      }

      const event: MouseMoveEvent = {
        position: movement.endPosition,
        cartesian,
        lngLat,
        previousCartesian
      }

      callback(event)
      previousCartesian = cartesian
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  /**
   * 监听鼠标按下事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onMouseDown(callback: (event: ClickEvent) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    const action = (event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const clickEvent = this._createClickEvent(event.position)
      callback(clickEvent)
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.LEFT_DOWN)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOWN)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  /**
   * 监听鼠标抬起事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onMouseUp(callback: (event: ClickEvent) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    const action = (event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const clickEvent = this._createClickEvent(event.position)
      callback(clickEvent)
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.LEFT_UP)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_UP)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  /**
   * 监听滚轮事件
   * @param callback - 回调函数，参数为滚轮方向 (1: 向外, -1: 向内)
   * @returns 取消监听函数
   */
  onWheel(callback: (direction: number) => void): Unsubscribe {
    const handler = this._getHandler()
    if (!handler) return () => {}

    const action = (delta: number) => {
      // delta > 0 表示滚轮向外 (放大)，< 0 表示向内 (缩小)
      callback(delta > 0 ? 1 : -1)
    }

    handler.setInputAction(action, Cesium.ScreenSpaceEventType.WHEEL)

    const unsubscribe = () => {
      handler.removeInputAction(Cesium.ScreenSpaceEventType.WHEEL)
    }

    this._registeredListeners.add(unsubscribe)
    return unsubscribe
  }

  // ============================================================
  // 拾取方法
  // ============================================================

  /**
   * 拾取屏幕位置的对象
   * @param position - 屏幕坐标
   * @returns 拾取结果
   */
  pick(position: Cesium.Cartesian2): PickResult | undefined {
    const scene = this._viewer.scene
    if (!scene) return undefined

    const pickedObject = scene.pick(position)
    if (!pickedObject) return undefined

    const cartesian = this._pickPosition(position)
    let lngLat: LngLatHeight | undefined

    if (cartesian) {
      lngLat = cartesianToLngLat(cartesian)
    }

    return {
      primitive: pickedObject.primitive ?? pickedObject,
      cartesian,
      lngLat
    }
  }

  /**
   * 穿透拾取 (获取穿透的所有对象)
   * @param position - 屏幕坐标
   * @param limit - 最大拾取数量，默认 10
   * @returns 拾取结果数组
   */
  drillPick(position: Cesium.Cartesian2, limit = 10): PickResult[] {
    const scene = this._viewer.scene
    if (!scene) return []

    const pickedObjects = scene.drillPick(position, limit)
    const results: PickResult[] = []

    const cartesian = this._pickPosition(position)
    let lngLat: LngLatHeight | undefined

    if (cartesian) {
      lngLat = cartesianToLngLat(cartesian)
    }

    for (const picked of pickedObjects) {
      results.push({
        primitive: picked.primitive ?? picked,
        cartesian,
        lngLat
      })
    }

    return results
  }

  /**
   * 获取屏幕位置的世界坐标
   * @param position - 屏幕坐标
   * @returns 世界坐标 (笛卡尔坐标)
   */
  private _pickPosition(position: Cesium.Cartesian2): Cesium.Cartesian3 | undefined {
    const scene = this._viewer.scene
    if (!scene) return undefined

    const cartesian = scene.pickPosition(position)
    return cartesian ?? undefined
  }

  // ============================================================
  // 辅助方法
  // ============================================================

  /**
   * 创建点击事件对象
   * @param position - 屏幕坐标
   * @returns 点击事件对象
   */
  private _createClickEvent(position: Cesium.Cartesian2): ClickEvent {
    const scene = this._viewer.scene
    let cartesian: Cesium.Cartesian3 | undefined
    let lngLat: LngLatHeight | undefined
    let pickedObject: unknown

    if (scene) {
      // 尝试拾取对象
      const picked = scene.pick(position)
      pickedObject = picked

      // 获取世界坐标
      cartesian = this._pickPosition(position)

      if (cartesian) {
        lngLat = cartesianToLngLat(cartesian)
      }
    }

    return {
      position,
      cartesian,
      lngLat,
      pickedObject
    }
  }

  /**
   * 屏幕坐标转经纬度
   * @param position - 屏幕坐标
   * @returns 经纬度高程
   */
  screenToLngLat(position: Cesium.Cartesian2): LngLatHeight | undefined {
    const cartesian = this._pickPosition(position)
    if (!cartesian) return undefined
    return cartesianToLngLat(cartesian)
  }

  /**
   * 屏幕坐标转世界坐标
   * @param position - 屏幕坐标
   * @returns 世界坐标
   */
  screenToCartesian(position: Cesium.Cartesian2): Cesium.Cartesian3 | undefined {
    return this._pickPosition(position)
  }
}

// 默认导出
export default CesiumEvent
