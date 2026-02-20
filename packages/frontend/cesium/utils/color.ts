import * as Cesium from 'cesium'

/**
 * Hex 字符串转 Cesium Color
 * @param hex - Hex 颜色字符串 (如 #FF0000 或 #FF0000FF)
 * @param alpha - 透明度 (0-1, 可选)
 * @returns Cesium Color
 */
export function hexToColor(hex: string, alpha?: number): Cesium.Color {
  const result = Cesium.Color.fromCssColorString(hex)
  if (alpha !== undefined) {
    result.alpha = alpha
  }
  return result
}

/**
 * RGBA 值转 Cesium Color
 * @param r - 红色 (0-255)
 * @param g - 绿色 (0-255)
 * @param b - 蓝色 (0-255)
 * @param a - 透明度 (0-1, 默认 1)
 * @returns Cesium Color
 */
export function rgbaToColor(r: number, g: number, b: number, a: number = 1): Cesium.Color {
  return Cesium.Color.fromBytes(r, g, b, Math.round(a * 255))
}

/**
 * Cesium Color 转 Hex 字符串
 * @param color - Cesium Color
 * @returns Hex 字符串 (如 #FF0000)
 */
export function colorToHex(color: Cesium.Color): string {
  const r = Math.round(color.red * 255)
    .toString(16)
    .padStart(2, '0')
  const g = Math.round(color.green * 255)
    .toString(16)
    .padStart(2, '0')
  const b = Math.round(color.blue * 255)
    .toString(16)
    .padStart(2, '0')
  return `#${r}${g}${b}`
}

/**
 * Cesium Color 转 CSS rgba 字符串
 * @param color - Cesium Color
 * @returns CSS rgba 字符串
 */
export function colorToRgba(color: Cesium.Color): string {
  const r = Math.round(color.red * 255)
  const g = Math.round(color.green * 255)
  const b = Math.round(color.blue * 255)
  const a = color.alpha
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

/**
 * 生成随机 Cesium Color
 * @param alpha - 透明度 (0-1, 默认 1)
 * @returns 随机 Cesium Color
 */
export function randomColor(alpha: number = 1): Cesium.Color {
  return Cesium.Color.fromBytes(
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.round(alpha * 255)
  )
}

/**
 * 常用颜色预设
 */
export const COLORS = {
  RED: Cesium.Color.RED,
  GREEN: Cesium.Color.GREEN,
  BLUE: Cesium.Color.BLUE,
  YELLOW: Cesium.Color.YELLOW,
  CYAN: Cesium.Color.CYAN,
  MAGENTA: Cesium.Color.MAGENTA,
  WHITE: Cesium.Color.WHITE,
  BLACK: Cesium.Color.BLACK,
  TRANSPARENT: Cesium.Color.TRANSPARENT,
  ORANGE: hexToColor('#FFA500'),
  PURPLE: hexToColor('#800080'),
  PINK: hexToColor('#FFC0CB'),
  BROWN: hexToColor('#A52A2A'),
  GRAY: hexToColor('#808080'),
  LIGHTGRAY: hexToColor('#D3D3D3'),
  DARKGRAY: hexToColor('#A9A9A9')
} as const

/**
 * 混合两个颜色
 * @param color1 - 第一个颜色
 * @param color2 - 第二个颜色
 * @param factor - 混合因子 (0-1, 0 为 color1, 1 为 color2)
 * @returns 混合后的颜色
 */
export function blendColors(
  color1: Cesium.Color,
  color2: Cesium.Color,
  factor: number
): Cesium.Color {
  return Cesium.Color.lerp(color1, color2, factor, new Cesium.Color())
}

/**
 * 调整颜色亮度
 * @param color - 原始颜色
 * @param factor - 亮度因子 (>1 变亮, <1 变暗)
 * @returns 调整后的颜色
 */
export function adjustBrightness(color: Cesium.Color, factor: number): Cesium.Color {
  return new Cesium.Color(
    Math.min(1, color.red * factor),
    Math.min(1, color.green * factor),
    Math.min(1, color.blue * factor),
    color.alpha
  )
}

/**
 * 调整颜色透明度
 * @param color - 原始颜色
 * @param alpha - 新透明度 (0-1)
 * @returns 调整后的颜色
 */
export function setAlpha(color: Cesium.Color, alpha: number): Cesium.Color {
  return color.withAlpha(alpha)
}
