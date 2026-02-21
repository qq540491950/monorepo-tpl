import * as Cesium from 'cesium'
import { CesiumViewer } from './CesiumViewer'
import type {
  CameraPosition,
  CameraOrientation,
  CameraTarget,
  Unsubscribe
} from '../types'
import { DEFAULT_CAMERA_POSITION } from './constants'

/**
 * CesiumCamera - Cesium 相机控制的面向对象封装
 *
 * 提供相机位置、姿态获取和飞行控制等功能。
 * 不依赖 Vue 响应式系统，避免性能问题。
 *
 * @example
 * ```ts
 * const viewer = new CesiumViewer('container')
 * await viewer.initialize()
 *
 * const camera = new CesiumCamera(viewer)
 *
 * // 获取当前位置
 * const pos = camera.getPosition()
 *
 * // 飞行到指定位置
 * await camera.flyTo({ longitude: 116.4, latitude: 39.9, height: 1000 })
 *
 * // 监听相机变化
 * const unsubscribe = camera.onChanged(() => {
 *   console.log('相机移动了', camera.getPosition())
 * })
 * ```
 */
export class CesiumCamera {
  /** 关联的 CesiumViewer 实例 */
  private readonly _viewer: CesiumViewer

  /** 相机变化监听器数量 */
  private _changeListenerCount = 0

  /**
   * 创建 CesiumCamera 实例
   * @param viewer - CesiumViewer 实例
   */
  constructor(viewer: CesiumViewer) {
    this._viewer = viewer
  }

  // ============================================================
  // 属性访问器
  // ============================================================

  /** 获取 Cesium Camera 实例 */
  get camera(): Cesium.Camera | null {
    return this._viewer.camera
  }

  /** 获取关联的 Viewer */
  get viewer(): CesiumViewer {
    return this._viewer
  }

  // ============================================================
  // 位置与姿态获取
  // ============================================================

  /**
   * 获取当前相机位置 (经纬度高程)
   * @returns 相机位置，如果 Viewer 未初始化则返回 undefined
   */
  getPosition(): CameraPosition | undefined {
    const camera = this.camera
    if (!camera) return undefined

    const cartographic = Cesium.Cartographic.fromCartesian(camera.position)
    return {
      longitude: Cesium.Math.toDegrees(cartographic.longitude),
      latitude: Cesium.Math.toDegrees(cartographic.latitude),
      height: cartographic.height
    }
  }

  /**
   * 获取当前相机姿态 (航向、俯仰、翻滚)
   * @returns 相机姿态，如果 Viewer 未初始化则返回 undefined
   */
  getOrientation(): CameraOrientation | undefined {
    const camera = this.camera
    if (!camera) return undefined

    return {
      heading: Cesium.Math.toDegrees(camera.heading),
      pitch: Cesium.Math.toDegrees(camera.pitch),
      roll: Cesium.Math.toDegrees(camera.roll)
    }
  }

  /**
   * 获取当前视口范围 (经纬度边界)
   * @returns 视口范围，如果 Viewer 未初始化则返回 undefined
   */
  getViewport(): {
    west: number
    south: number
    east: number
    north: number
  } | undefined {
    const scene = this._viewer.scene
    if (!scene) return undefined

    const rectangle = scene.globe?.show ? scene.globe.cartographicLimitRectangle : undefined

    if (rectangle) {
      return {
        west: Cesium.Math.toDegrees(rectangle.west),
        south: Cesium.Math.toDegrees(rectangle.south),
        east: Cesium.Math.toDegrees(rectangle.east),
        north: Cesium.Math.toDegrees(rectangle.north)
      }
    }

    // 如果没有 cartographicLimitRectangle，使用相机视角计算
    const camera = this.camera
    if (!camera) return undefined

    // 使用简单的估算方法
    const position = this.getPosition()
    if (!position) return undefined

    // 根据高度估算视口范围 (简化计算)
    const degree = position.height / 111000 // 粗略转换
    return {
      west: position.longitude - degree,
      south: position.latitude - degree,
      east: position.longitude + degree,
      north: position.latitude + degree
    }
  }

  // ============================================================
  // 相机移动
  // ============================================================

  /**
   * 飞行到指定位置
   * @param target - 目标位置和姿态
   * @param duration - 飞行时间 (毫秒)，默认 3000ms
   * @returns Promise，飞行完成时 resolve
   */
  async flyTo(target: CameraTarget, duration = 3000): Promise<void> {
    const camera = this.camera
    if (!camera) {
      return Promise.reject(new Error('CesiumCamera: Viewer 未初始化'))
    }

    return new Promise((resolve, reject) => {
      try {
        camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(
            target.longitude,
            target.latitude,
            target.height
          ),
          orientation: {
            heading: Cesium.Math.toRadians(target.heading ?? 0),
            pitch: Cesium.Math.toRadians(target.pitch ?? -90),
            roll: Cesium.Math.toRadians(target.roll ?? 0)
          },
          duration: duration / 1000,
          complete: () => resolve(),
          cancel: () => resolve() // 取消也视为完成
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * 直接设置视角 (无动画)
   * @param target - 目标位置和姿态
   */
  setView(target: CameraTarget): void {
    const camera = this.camera
    if (!camera) {
      console.warn('CesiumCamera: Viewer 未初始化')
      return
    }

    camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(
        target.longitude,
        target.latitude,
        target.height
      ),
      orientation: {
        heading: Cesium.Math.toRadians(target.heading ?? 0),
        pitch: Cesium.Math.toRadians(target.pitch ?? -90),
        roll: Cesium.Math.toRadians(target.roll ?? 0)
      }
    })
  }

  /**
   * 放大 (减少高度)
   * @param amount - 缩放量，默认 2
   */
  zoomIn(amount = 2): void {
    const camera = this.camera
    if (!camera) return

    camera.zoomIn(amount)
  }

  /**
   * 缩小 (增加高度)
   * @param amount - 缩放量，默认 2
   */
  zoomOut(amount = 2): void {
    const camera = this.camera
    if (!camera) return

    camera.zoomOut(amount)
  }

  /**
   * 看向指定点
   * @param target - 目标位置
   */
  lookAt(target: CameraPosition): void {
    const camera = this.camera
    if (!camera) return

    const targetPosition = Cesium.Cartesian3.fromDegrees(
      target.longitude,
      target.latitude,
      target.height
    )

    camera.lookAt(targetPosition, new Cesium.Cartesian3(0, 0, target.height * 0.5))
  }

  /**
   * 重置视角到默认位置
   */
  resetView(): void {
    this.setView({
      longitude: DEFAULT_CAMERA_POSITION.longitude,
      latitude: DEFAULT_CAMERA_POSITION.latitude,
      height: DEFAULT_CAMERA_POSITION.height,
      heading: 0,
      pitch: -90,
      roll: 0
    })
  }

  /**
   * 飞行到指定实体
   * @param entity - Cesium 实体
   * @param duration - 飞行时间 (毫秒)
   */
  async flyToEntity(entity: Cesium.Entity, duration = 3000): Promise<void> {
    const viewer = this._viewer.viewer
    if (!viewer) {
      return Promise.reject(new Error('CesiumCamera: Viewer 未初始化'))
    }

    return new Promise((resolve, reject) => {
      try {
        viewer.flyTo(entity, {
          duration: duration / 1000
        }).then(() => resolve()).catch(() => resolve())
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * 缩放到包含所有数据源
   */
  async zoomToDataSources(): Promise<void> {
    const viewer = this._viewer.viewer
    if (!viewer) return

    try {
      const dataSources = viewer.dataSources
      for (let i = 0; i < dataSources.length; i++) {
        const ds = dataSources.get(i)
        await viewer.zoomTo(ds)
      }
    } catch (error) {
      console.warn('CesiumCamera: zoomToDataSources error', error)
    }
  }

  // ============================================================
  // 事件监听
  // ============================================================

  /**
   * 监听相机变化事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onChanged(callback: () => void): Unsubscribe {
    const camera = this.camera
    if (!camera) {
      return () => {}
    }

    camera.changed.addEventListener(callback)
    this._changeListenerCount++

    return () => {
      camera.changed.removeEventListener(callback)
      this._changeListenerCount--
    }
  }

  /**
   * 监听相机移动开始事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onMoveStart(callback: () => void): Unsubscribe {
    const camera = this.camera
    if (!camera) return () => {}

    camera.moveStart.addEventListener(callback)
    return () => camera.moveStart.removeEventListener(callback)
  }

  /**
   * 监听相机移动结束事件
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  onMoveEnd(callback: () => void): Unsubscribe {
    const camera = this.camera
    if (!camera) return () => {}

    camera.moveEnd.addEventListener(callback)
    return () => camera.moveEnd.removeEventListener(callback)
  }

  // ============================================================
  // 工具方法
  // ============================================================

  /**
   * 计算从当前位置到目标的距离
   * @param target - 目标位置
   * @returns 距离 (米)
   */
  distanceTo(target: CameraPosition): number {
    const position = this.getPosition()
    if (!position) return 0

    const start = Cesium.Cartographic.fromDegrees(position.longitude, position.latitude)
    const end = Cesium.Cartographic.fromDegrees(target.longitude, target.latitude)

    const geodesic = new Cesium.EllipsoidGeodesic(start, end)
    return geodesic.surfaceDistance
  }

  /**
   * 判断点是否在当前视口内
   * @param point - 点坐标
   * @returns 是否在视口内
   */
  isInViewport(point: { longitude: number; latitude: number }): boolean {
    const scene = this._viewer.scene
    if (!scene) return false

    try {
      const cartesian = Cesium.Cartesian3.fromDegrees(point.longitude, point.latitude)
      const visibility = Cesium.Intersect.OUTSIDE

      // 使用 camera 方向和位置计算是否可见
      const cameraPosition = scene.camera.position
      const direction = Cesium.Cartesian3.subtract(cartesian, cameraPosition, new Cesium.Cartesian3())
      const distance = Cesium.Cartesian3.magnitude(direction)

      // 简单的距离判断 (可自定义阈值)
      return distance < 10000000 // 10000km 内认为可见
    } catch {
      return false
    }
  }
}

// 默认导出
export default CesiumCamera
