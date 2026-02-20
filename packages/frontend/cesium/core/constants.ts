import * as Cesium from 'cesium'

/**
 * 默认 Viewer 配置
 */
export const DEFAULT_VIEWER_OPTIONS: Partial<Cesium.Viewer.ConstructorOptions> = {
  animation: false,
  timeline: false,
  baseLayerPicker: false,
  fullscreenButton: false,
  vrButton: false,
  geocoder: false,
  homeButton: false,
  infoBox: false,
  sceneModePicker: false,
  selectionIndicator: false,
  navigationHelpButton: false,
  shouldAnimate: true
}

/**
 * 默认相机位置 (中国中心)
 */
export const DEFAULT_CAMERA_POSITION = {
  longitude: 116.3,
  latitude: 39.9,
  height: 10000000
}

/**
 * 影像提供商配置
 */
export const IMAGERY_PROVIDERS = {
  // 天地图影像
  TIANDITU_IMG: {
    url: 'https://t{s}.tianditu.gov.cn/img_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=img&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk={tk}',
    name: '天地图影像'
  },
  // 天地图矢量
  TIANDITU_VEC: {
    url: 'https://t{s}.tianditu.gov.cn/vec_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=vec&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk={tk}',
    name: '天地图矢量'
  },
  // OpenStreetMap
  OSM: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    name: 'OpenStreetMap'
  },
  // 高德影像
  AMAP_IMG: {
    url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
    name: '高德影像'
  },
  // 高德矢量
  AMAP_VEC: {
    url: 'https://webrd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}',
    name: '高德矢量'
  }
} as const

/**
 * 地形提供商配置
 */
export const TERRAIN_PROVIDERS = {
  // Cesium World Terrain
  CESIUM_WORLD: {
    url: Cesium.IonResource.fromAssetId(1),
    name: 'Cesium World Terrain'
  },
  // 无地形 (椭球面)
  NONE: {
    url: null,
    name: '无地形'
  }
} as const
