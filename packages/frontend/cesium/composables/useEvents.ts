import { watch, type ShallowRef } from 'vue'
import { tryOnScopeDispose } from '@vueuse/core'
import * as Cesium from 'cesium'
import { isViewerReady } from '../core/viewer'

/**
 * 点击事件回调参数
 */
export interface ClickEvent {
  /** 屏幕坐标 */
  position: Cesium.Cartesian2
  /** 世界坐标 (可能为 undefined) */
  cartesian: Cesium.Cartesian3 | undefined
  /** 拾取的对象 */
  pickedObject: unknown
}

/**
 * useEvents 配置选项
 */
export interface UseEventsOptions {
  /** Viewer 引用 */
  viewer: ShallowRef<Cesium.Viewer | null>
}

/**
 * useEvents 返回值
 */
export interface UseEventsReturn {
  /** 监听点击事件 */
  onClick: (callback: (event: ClickEvent) => void) => () => void
  /** 监听双击事件 */
  onDoubleClick: (callback: (position: Cesium.Cartesian2) => void) => () => void
  /** 监听鼠标移动 */
  onMouseMove: (callback: (position: Cesium.Cartesian2) => void) => () => void
  /** 监听相机变化 */
  onCameraChanged: (callback: () => void) => () => void
  /** 拾取对象 */
  pick: (position: Cesium.Cartesian2) => unknown
  /** 拾取世界坐标 */
  pickPosition: (position: Cesium.Cartesian2) => Cesium.Cartesian3 | undefined
  /** 穿透拾取 */
  drillPick: (position: Cesium.Cartesian2, limit?: number) => unknown[]
}

type EventRemover = () => void

/**
 * 事件处理 Composable
 * @param options - 配置选项
 * @returns 事件相关方法
 */
export function useEvents(options: UseEventsOptions): UseEventsReturn {
  const { viewer } = options

  const eventRemovers: EventRemover[] = []

  /**
   * 清理所有事件监听
   */
  const cleanup = (): void => {
    eventRemovers.forEach((remove) => remove())
    eventRemovers.length = 0
  }

  /**
   * 拾取对象
   */
  const pick = (position: Cesium.Cartesian2): unknown => {
    if (!isViewerReady(viewer.value)) return undefined
    return viewer.value.scene.pick(position)
  }

  /**
   * 拾取世界坐标
   */
  const pickPosition = (position: Cesium.Cartesian2): Cesium.Cartesian3 | undefined => {
    if (!isViewerReady(viewer.value)) return undefined
    return viewer.value.scene.pickPosition(position)
  }

  /**
   * 穿透拾取
   */
  const drillPick = (position: Cesium.Cartesian2, limit: number = 10): unknown[] => {
    if (!isViewerReady(viewer.value)) return []
    return viewer.value.scene.drillPick(position, limit)
  }

  /**
   * 监听点击事件
   */
  const onClick = (callback: (event: ClickEvent) => void): EventRemover => {
    if (!isViewerReady(viewer.value)) return () => {}

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.value.scene.canvas)

    handler.setInputAction((event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const position = event.position
      const cartesian = viewer.value!.scene.pickPosition(position)
      const pickedObject = pick(position)

      callback({
        position,
        cartesian: cartesian ?? undefined,
        pickedObject
      })
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

    const remove = () => {
      handler.destroy()
    }

    eventRemovers.push(remove)
    return remove
  }

  /**
   * 监听双击事件
   */
  const onDoubleClick = (callback: (position: Cesium.Cartesian2) => void): EventRemover => {
    if (!isViewerReady(viewer.value)) return () => {}

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.value.scene.canvas)

    handler.setInputAction((event: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      callback(event.position)
    }, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK)

    const remove = () => {
      handler.destroy()
    }

    eventRemovers.push(remove)
    return remove
  }

  /**
   * 监听鼠标移动
   */
  const onMouseMove = (callback: (position: Cesium.Cartesian2) => void): EventRemover => {
    if (!isViewerReady(viewer.value)) return () => {}

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.value.scene.canvas)

    handler.setInputAction((event: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
      callback(event.endPosition)
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

    const remove = () => {
      handler.destroy()
    }

    eventRemovers.push(remove)
    return remove
  }

  /**
   * 监听相机变化
   */
  const onCameraChanged = (callback: () => void): EventRemover => {
    if (!isViewerReady(viewer.value)) return () => {}

    const remove = viewer.value.camera.changed.addEventListener(callback)
    eventRemovers.push(remove)
    return remove
  }

  // 监听 viewer 变化
  watch(viewer, (newViewer, oldViewer) => {
    if (oldViewer !== newViewer) {
      cleanup()
    }
  })

  // 清理
  tryOnScopeDispose(() => {
    cleanup()
  })

  return {
    onClick,
    onDoubleClick,
    onMouseMove,
    onCameraChanged,
    pick,
    pickPosition,
    drillPick
  }
}
