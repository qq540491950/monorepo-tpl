import { ref, onScopeDispose, type Ref, type ShallowRef } from 'vue'
import { CesiumViewer } from '../core/CesiumViewer'
import { CesiumCamera } from '../core/CesiumCamera'
import type { CameraPosition, CameraOrientation, Unsubscribe } from '../types'

/**
 * useReactiveCameraPosition - 响应式相机位置适配器
 *
 * 仅在需要在 UI 中实时显示相机位置时使用。
 * 使用 requestAnimationFrame 进行节流，避免性能问题。
 *
 * ⚠️ 注意：此 Hook 会持续监听相机变化，仅在确实需要 UI 同步时使用。
 *
 * @example
 * ```vue
 * <template>
 *   <div class="camera-info">
 *     经度: {{ position.longitude.toFixed(4) }}
 *     纬度: {{ position.latitude.toFixed(4) }}
 *     高度: {{ position.height.toFixed(0) }}m
 *   </div>
 * </template>
 *
 * <script setup>
 * const { viewer } = useViewer()
 * const position = useReactiveCameraPosition(viewer)
 * </script>
 * ```
 *
 * @param viewerRef - CesiumViewer 实例引用
 * @param options - 配置选项
 * @returns 响应式相机位置
 */
export function useReactiveCameraPosition(
  viewerRef: ShallowRef<CesiumViewer | null>,
  options?: {
    /** 更新间隔 (毫秒)，默认 100ms */
    throttle?: number
  }
): Ref<CameraPosition> {
  const position = ref<CameraPosition>({
    longitude: 0,
    latitude: 0,
    height: 0
  })

  let camera: CesiumCamera | null = null
  let unsubscribe: Unsubscribe | null = null
  let rafId: number | null = null
  let lastUpdate = 0
  const throttle = options?.throttle ?? 100

  const updatePosition = () => {
    if (!camera) return

    const now = performance.now()
    if (now - lastUpdate < throttle) {
      return
    }
    lastUpdate = now

    const pos = camera.getPosition()
    if (pos) {
      position.value = pos
    }
  }

  const startWatching = () => {
    if (!viewerRef.value) return

    camera = new CesiumCamera(viewerRef.value)

    // 使用 RAF 节流更新
    unsubscribe = camera.onChanged(() => {
      if (rafId) {
        cancelAnimationFrame(rafId)
      }
      rafId = requestAnimationFrame(updatePosition)
    })

    // 立即更新一次
    updatePosition()
  }

  const stopWatching = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
    camera = null
  }

  // 监听 viewer 变化
  const unwatch = $watch(
    () => viewerRef.value?.isReady,
    (isReady) => {
      stopWatching()
      if (isReady) {
        startWatching()
      }
    },
    { immediate: true }
  )

  // 清理
  onScopeDispose(() => {
    stopWatching()
    unwatch?.()
  })

  return position
}

/**
 * useReactiveCamera - 响应式相机完整适配器
 *
 * 提供相机位置和姿态的响应式引用。
 * 使用 requestAnimationFrame 进行节流，避免性能问题。
 *
 * ⚠️ 注意：此 Hook 会持续监听相机变化，仅在确实需要 UI 同步时使用。
 *
 * @example
 * ```vue
 * <template>
 *   <div class="camera-info">
 *     位置: {{ position.longitude.toFixed(4) }}, {{ position.latitude.toFixed(4) }}
 *     朝向: {{ orientation.heading.toFixed(0) }}°
 *   </div>
 * </template>
 *
 * <script setup>
 * const { viewer } = useViewer()
 * const { position, orientation } = useReactiveCamera(viewer)
 * </script>
 * ```
 *
 * @param viewerRef - CesiumViewer 实例引用
 * @param options - 配置选项
 * @returns 响应式相机状态
 */
export function useReactiveCamera(
  viewerRef: ShallowRef<CesiumViewer | null>,
  options?: {
    /** 更新间隔 (毫秒)，默认 100ms */
    throttle?: number
  }
): {
  position: Ref<CameraPosition>
  orientation: Ref<CameraOrientation>
} {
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

  let camera: CesiumCamera | null = null
  let unsubscribe: Unsubscribe | null = null
  let rafId: number | null = null
  let lastUpdate = 0
  const throttle = options?.throttle ?? 100

  const updateState = () => {
    if (!camera) return

    const now = performance.now()
    if (now - lastUpdate < throttle) {
      return
    }
    lastUpdate = now

    const pos = camera.getPosition()
    const ori = camera.getOrientation()

    if (pos) {
      position.value = pos
    }
    if (ori) {
      orientation.value = ori
    }
  }

  const startWatching = () => {
    if (!viewerRef.value) return

    camera = new CesiumCamera(viewerRef.value)

    unsubscribe = camera.onChanged(() => {
      if (rafId) {
        cancelAnimationFrame(rafId)
      }
      rafId = requestAnimationFrame(updateState)
    })

    updateState()
  }

  const stopWatching = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
    camera = null
  }

  // 监听 viewer 变化
  const unwatch = $watch(
    () => viewerRef.value?.isReady,
    (isReady) => {
      stopWatching()
      if (isReady) {
        startWatching()
      }
    },
    { immediate: true }
  )

  // 清理
  onScopeDispose(() => {
    stopWatching()
    unwatch?.()
  })

  return {
    position,
    orientation
  }
}

// 辅助函数：简化的 watch
function $watch<T>(
  getter: () => T,
  callback: (value: T) => void,
  options?: { immediate?: boolean }
): () => void {
  let oldValue: T

  const check = () => {
    const newValue = getter()
    if (newValue !== oldValue) {
      oldValue = newValue
      callback(newValue)
    }
  }

  if (options?.immediate) {
    check()
  }

  // 使用定时器进行轮询检查 (简化实现)
  const intervalId = setInterval(check, 100)

  return () => clearInterval(intervalId)
}
