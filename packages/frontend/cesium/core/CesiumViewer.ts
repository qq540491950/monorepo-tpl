import * as Cesium from 'cesium'
import type {
  ViewerOptions,
  ViewerEventType,
  ViewerEventCallback,
  Unsubscribe
} from '../types'
import { DEFAULT_VIEWER_OPTIONS, DEFAULT_CAMERA_POSITION } from './constants'

/**
 * CesiumViewer - Cesium Viewer 的面向对象封装
 *
 * 核心类，不依赖 Vue 响应式系统，避免性能问题。
 * 所有状态管理使用原生 JavaScript，事件系统独立实现。
 *
 * @example
 * ```ts
 * // 创建实例
 * const viewer = new CesiumViewer('container', { ionToken: 'your-token' })
 *
 * // 初始化
 * await viewer.initialize()
 *
 * // 监听事件
 * viewer.on('ready', () => console.log('Viewer ready'))
 *
 * // 销毁
 * viewer.destroy()
 * ```
 */
export class CesiumViewer {
  /** Cesium Viewer 实例 */
  private _viewer: Cesium.Viewer | null = null

  /** 容器元素 */
  private readonly _container: string | HTMLElement

  /** 配置选项 */
  private readonly _options: ViewerOptions

  /** 是否已初始化 */
  private _isReady = false

  /** 事件监听器映射 */
  private readonly _listeners: Map<ViewerEventType, Set<ViewerEventCallback>> = new Map()

  /** resize 观察器 */
  private _resizeObserver: ResizeObserver | null = null

  /**
   * 创建 CesiumViewer 实例
   * @param container - 容器元素或选择器
   * @param options - 配置选项
   */
  constructor(container: string | HTMLElement, options: ViewerOptions = {}) {
    this._container = container
    this._options = options
  }

  // ============================================================
  // 属性访问器
  // ============================================================

  /** 获取 Cesium Viewer 实例 */
  get viewer(): Cesium.Viewer | null {
    return this._viewer
  }

  /** 获取容器元素 */
  get container(): string | HTMLElement {
    return this._container
  }

  /** 是否已初始化 */
  get isReady(): boolean {
    return this._isReady
  }

  /** 获取场景 */
  get scene(): Cesium.Scene | null {
    return this._viewer?.scene ?? null
  }

  /** 获取相机 */
  get camera(): Cesium.Camera | null {
    return this._viewer?.camera ?? null
  }

  /** 获取相机集合 */
  get entities(): Cesium.EntityCollection | null {
    return this._viewer?.entities ?? null
  }

  /** 获取数据源集合 */
  get dataSources(): Cesium.DataSourceCollection | null {
    return this._viewer?.dataSources ?? null
  }

  /** 获取影像图层集合 */
  get imageryLayers(): Cesium.ImageryLayerCollection | null {
    return this._viewer?.imageryLayers ?? null
  }

  // ============================================================
  // 初始化与销毁
  // ============================================================

  /**
   * 设置 Cesium Ion 访问令牌
   * @param token - Cesium Ion token
   */
  static setIonToken(token: string): void {
    Cesium.Ion.defaultAccessToken = token
  }

  /**
   * 检查 Viewer 是否有效且未销毁
   * @param viewer - Cesium Viewer 实例
   * @returns 是否有效
   */
  static isViewerReady(viewer: Cesium.Viewer | null): viewer is Cesium.Viewer {
    return viewer !== null && !viewer.isDestroyed()
  }

  /**
   * 初始化 Viewer
   * @returns Promise，初始化完成时 resolve
   */
  async initialize(): Promise<void> {
    if (this._isReady) {
      console.warn('CesiumViewer: 已经初始化，请勿重复调用 initialize()')
      return
    }

    try {
      // 设置 Ion token
      if (this._options.ionToken) {
        CesiumViewer.setIonToken(this._options.ionToken)
      }

      // 合并默认配置
      const mergedOptions: Cesium.Viewer.ConstructorOptions = {
        ...DEFAULT_VIEWER_OPTIONS,
        ...this._options.viewerOptions
      }

      // 创建 Viewer
      this._viewer = new Cesium.Viewer(this._container, mergedOptions)
      this._isReady = true

      // 设置默认视角
      this._setDefaultView()

      // 监听容器大小变化
      this._setupResizeObserver()

      // 触发 ready 事件
      this._emit('ready', this)

      return Promise.resolve()
    } catch (error) {
      this._emit('error', error)
      return Promise.reject(error)
    }
  }

  /**
   * 销毁 Viewer 并清理资源
   */
  destroy(): void {
    if (!this._isReady || !this._viewer) {
      return
    }

    // 清理 ResizeObserver
    if (this._resizeObserver) {
      this._resizeObserver.disconnect()
      this._resizeObserver = null
    }

    // 销毁 Viewer
    if (!this._viewer.isDestroyed()) {
      this._viewer.destroy()
    }

    this._viewer = null
    this._isReady = false

    // 触发 destroy 事件
    this._emit('destroy', this)

    // 清理所有事件监听器
    this._listeners.clear()
  }

  /**
   * 调整 Viewer 大小
   */
  resize(): void {
    if (CesiumViewer.isViewerReady(this._viewer)) {
      this._viewer.resize()
      this._emit('resize', this)
    }
  }

  // ============================================================
  // 事件系统
  // ============================================================

  /**
   * 监听事件
   * @param event - 事件类型
   * @param callback - 回调函数
   * @returns 取消监听函数
   */
  on<T = unknown>(event: ViewerEventType, callback: ViewerEventCallback<T>): Unsubscribe {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set())
    }
    this._listeners.get(event)!.add(callback as ViewerEventCallback)

    // 返回清理函数
    return () => {
      this._listeners.get(event)?.delete(callback as ViewerEventCallback)
    }
  }

  /**
   * 取消监听事件
   * @param event - 事件类型
   * @param callback - 回调函数
   */
  off<T = unknown>(event: ViewerEventType, callback: ViewerEventCallback<T>): void {
    this._listeners.get(event)?.delete(callback as ViewerEventCallback)
  }

  /**
   * 触发事件
   * @param event - 事件类型
   * @param data - 事件数据
   */
  private _emit<T = unknown>(event: ViewerEventType, data?: T): void {
    this._listeners.get(event)?.forEach(callback => {
      try {
        callback(data)
      } catch (error) {
        console.error(`CesiumViewer: 事件回调执行错误 [${event}]`, error)
      }
    })
  }

  // ============================================================
  // 私有方法
  // ============================================================

  /**
   * 设置默认视角
   */
  private _setDefaultView(): void {
    if (!this._viewer) return

    this._viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(
        DEFAULT_CAMERA_POSITION.longitude,
        DEFAULT_CAMERA_POSITION.latitude,
        DEFAULT_CAMERA_POSITION.height
      )
    })
  }

  /**
   * 设置 ResizeObserver 监听容器大小变化
   */
  private _setupResizeObserver(): void {
    const containerEl =
      typeof this._container === 'string'
        ? document.getElementById(this._container)
        : this._container

    if (!containerEl || typeof ResizeObserver === 'undefined') {
      return
    }

    this._resizeObserver = new ResizeObserver(() => {
      this.resize()
    })

    this._resizeObserver.observe(containerEl)
  }
}

// 默认导出
export default CesiumViewer
