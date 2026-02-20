import { ref, watch, type Ref, type ShallowRef } from 'vue'
import { tryOnScopeDispose } from '@vueuse/core'
import * as Cesium from 'cesium'
import { isViewerReady } from '../core/viewer'

/**
 * 相机位置
 */
export interface CameraPosition {
  longitude: number
  latitude: number
  height: number
}

/**
 * 相机姿态
 */
export interface CameraOrientation {
  heading: number
  pitch: number
  roll: number
}

/**
 * useCamera 配置选项
 */
export interface UseCameraOptions {
  /** Viewer 引用 */
  viewer: ShallowRef<Cesium.Viewer | null>
}

/**
 * useCamera 返回值
 */
export interface UseCameraReturn {
  /** 相机位置 (经纬度) */
  position: Ref<CameraPosition>
  /** 相机姿态 */
  orientation: Ref<CameraOrientation>
  /** 飞行到指定位置 */
  flyTo: (lon: number, lat: number, height: number, duration?: number) => Promise<void>
  /** 设置视角 (无动画) */
  setView: (lon: number, lat: number, height: number, heading?: number, pitch?: number) => void
  /** 放大 */
  zoomIn: (amount?: number) => void
  /** 缩小 */
  zoomOut: (amount?: number) => void
  /** 看向指定点 */
  lookAt: (lon: number, lat: number, height: number) => void
  /** 重置视角 */
  resetView: () => void
}

/**
 * 相机控制 Composable
 * @param options - 配置选项
 * @returns 相机相关状态和方法
 */
export function useCamera(options: UseCameraOptions): UseCameraReturn {
  const { viewer } = options

  const position = ref<CameraPosition>({
    longitude: 0,
    latitude: 0,
    height: 0
  })

  const orientation = ref<CameraOrientation>({
    heading: 0,
    pitch: 0,
    roll: 0
  })

  let removeCallback: (() => void) | null = null

  /**
   * 更新相机状态
   */
  const updateCameraState = (): void => {
    if (!isViewerReady(viewer.value)) return

    const camera = viewer.value.camera
    const cartographic = camera.positionCartographic

    position.value = {
      longitude: Cesium.Math.toDegrees(cartographic.longitude),
      latitude: Cesium.Math.toDegrees(cartographic.latitude),
      height: cartographic.height
    }

    orientation.value = {
      heading: Cesium.Math.toDegrees(camera.heading),
      pitch: Cesium.Math.toDegrees(camera.pitch),
      roll: Cesium.Math.toDegrees(camera.roll)
    }
  }

  /**
   * 开始监听相机变化
   */
  const startWatching = (): void => {
    if (!isViewerReady(viewer.value)) return

    removeCallback = viewer.value.camera.changed.addEventListener(updateCameraState)
    updateCameraState()
  }

  /**
   * 停止监听相机变化
   */
  const stopWatching = (): void => {
    if (removeCallback) {
      removeCallback()
      removeCallback = null
    }
  }

  /**
   * 飞行到指定位置
   */
  const flyTo = (lon: number, lat: number, height: number, duration: number = 2): Promise<void> => {
    return new Promise((resolve) => {
      if (!isViewerReady(viewer.value)) {
        resolve()
        return
      }

      viewer.value.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon, lat, height),
        duration,
        complete: () => resolve()
      })
    })
  }

  /**
   * 设置视角 (无动画)
   */
  const setView = (
    lon: number,
    lat: number,
    height: number,
    heading: number = 0,
    pitch: number = -90
  ): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(lon, lat, height),
      orientation: {
        heading: Cesium.Math.toRadians(heading),
        pitch: Cesium.Math.toRadians(pitch),
        roll: 0
      }
    })
  }

  /**
   * 放大
   */
  const zoomIn = (amount: number = 2): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.camera.zoomIn(amount)
  }

  /**
   * 缩小
   */
  const zoomOut = (amount: number = 2): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.camera.zoomOut(amount)
  }

  /**
   * 看向指定点
   */
  const lookAt = (lon: number, lat: number, height: number): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.camera.lookAt(
      Cesium.Cartesian3.fromDegrees(lon, lat, height),
      new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-45), 0)
    )
  }

  /**
   * 重置视角
   */
  const resetView = (): void => {
    if (!isViewerReady(viewer.value)) return

    viewer.value.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
  }

  // 监听 viewer 变化
  watch(
    viewer,
    (newViewer) => {
      stopWatching()
      if (isViewerReady(newViewer)) {
        startWatching()
      }
    },
    { immediate: true }
  )

  // 清理
  tryOnScopeDispose(() => {
    stopWatching()
  })

  return {
    position,
    orientation,
    flyTo,
    setView,
    zoomIn,
    zoomOut,
    lookAt,
    resetView
  }
}
