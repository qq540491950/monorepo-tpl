import * as Cesium from 'cesium'

/**
 * 坐标结果
 */
export interface LngLatHeight {
  longitude: number
  latitude: number
  height: number
}

/**
 * 笛卡尔坐标转经纬度高程
 * @param cartesian - 笛卡尔坐标
 * @returns 经纬度高程
 */
export function cartesianToLngLat(cartesian: Cesium.Cartesian3): LngLatHeight {
  const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
  return {
    longitude: Cesium.Math.toDegrees(cartographic.longitude),
    latitude: Cesium.Math.toDegrees(cartographic.latitude),
    height: cartographic.height
  }
}

/**
 * 经纬度高程转笛卡尔坐标
 * @param longitude - 经度
 * @param latitude - 纬度
 * @param height - 高程 (默认 0)
 * @returns 笛卡尔坐标
 */
export function lngLatToCartesian(
  longitude: number,
  latitude: number,
  height: number = 0
): Cesium.Cartesian3 {
  return Cesium.Cartesian3.fromDegrees(longitude, latitude, height)
}

/**
 * 屏幕坐标转笛卡尔坐标
 * @param viewer - Cesium Viewer
 * @param screenPosition - 屏幕坐标
 * @returns 笛卡尔坐标 (可能为 undefined)
 */
export function screenToCartesian(
  viewer: Cesium.Viewer,
  screenPosition: Cesium.Cartesian2
): Cesium.Cartesian3 | undefined {
  const cartesian = viewer.scene.pickPosition(screenPosition)
  return cartesian ?? undefined
}

/**
 * 屏幕坐标转经纬度
 * @param viewer - Cesium Viewer
 * @param screenPosition - 屏幕坐标
 * @returns 经纬度高程 (可能为 undefined)
 */
export function screenToLngLat(
  viewer: Cesium.Viewer,
  screenPosition: Cesium.Cartesian2
): LngLatHeight | undefined {
  const cartesian = screenToCartesian(viewer, screenPosition)
  if (!cartesian) return undefined
  return cartesianToLngLat(cartesian)
}

/**
 * 计算两点之间的距离 (米)
 * @param point1 - 第一个点
 * @param point2 - 第二个点
 * @returns 距离 (米)
 */
export function calculateDistance(
  point1: { longitude: number; latitude: number },
  point2: { longitude: number; latitude: number }
): number {
  const geodesic = new Cesium.EllipsoidGeodesic(
    Cesium.Cartographic.fromDegrees(point1.longitude, point1.latitude),
    Cesium.Cartographic.fromDegrees(point2.longitude, point2.latitude)
  )
  return geodesic.surfaceDistance
}

/**
 * 计算多点组成的折线总长度
 * @param points - 点数组
 * @returns 总长度 (米)
 */
export function calculateTotalDistance(
  points: Array<{ longitude: number; latitude: number }>
): number {
  if (points.length < 2) return 0

  let total = 0
  for (let i = 0; i < points.length - 1; i++) {
    total += calculateDistance(points[i], points[i + 1])
  }
  return total
}

/**
 * 格式化经纬度为字符串
 * @param longitude - 经度
 * @param latitude - 纬度
 * @param precision - 小数位数 (默认 6)
 * @returns 格式化字符串
 */
export function formatLngLat(longitude: number, latitude: number, precision: number = 6): string {
  const lng = longitude.toFixed(precision)
  const lat = latitude.toFixed(precision)
  const lngDir = longitude >= 0 ? 'E' : 'W'
  const latDir = latitude >= 0 ? 'N' : 'S'
  return `${Math.abs(parseFloat(lng))}°${lngDir}, ${Math.abs(parseFloat(lat))}°${latDir}`
}

/**
 * 计算两点之间的方位角 (度)
 * @param point1 - 起点经纬度
 * @param point2 - 终点经纬度
 * @returns 方位角 (度, 0-360)
 */
export function calculateBearing(
  point1: { longitude: number; latitude: number },
  point2: { longitude: number; latitude: number }
): number {
  const startCartographic = Cesium.Cartographic.fromDegrees(point1.longitude, point1.latitude)
  const endCartographic = Cesium.Cartographic.fromDegrees(point2.longitude, point2.latitude)

  const geodesic = new Cesium.EllipsoidGeodesic(startCartographic, endCartographic)
  const heading = geodesic.startHeading

  // 转换为 0-360 度
  let bearing = Cesium.Math.toDegrees(heading)
  if (bearing < 0) bearing += 360

  return bearing
}

/**
 * 根据起点、方位角和距离计算终点
 * @param start - 起点
 * @param bearing - 方位角 (度)
 * @param distance - 距离 (米)
 * @returns 终点经纬度
 */
export function getDestinationPoint(
  start: { longitude: number; latitude: number },
  bearing: number,
  distance: number
): LngLatHeight {
  const startCartographic = Cesium.Cartographic.fromDegrees(start.longitude, start.latitude)
  const heading = Cesium.Math.toRadians(bearing)

  // 使用 RhumbLine 计算终点
  const rhumbLine = new Cesium.EllipsoidRhumbLine(
    startCartographic,
    heading,
    distance,
    Cesium.Ellipsoid.WGS84
  )

  const destination = rhumbLine.interpolateUsingSurfaceDistance(distance)

  return {
    longitude: Cesium.Math.toDegrees(destination.longitude),
    latitude: Cesium.Math.toDegrees(destination.latitude),
    height: 0
  }
}
