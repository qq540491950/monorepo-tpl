<template>
  <div class="cesium-demo">
    <div ref="container" class="cesium-container"></div>

    <!-- 控制面板 -->
    <div class="control-panel">
      <div class="panel-header">
        <h3>Cesium Demo</h3>
        <span :class="['status', isReady ? 'ready' : 'loading']">
          {{ isReady ? 'Ready' : 'Loading...' }}
        </span>
      </div>

      <div class="panel-section">
        <h4>Camera Controls</h4>
        <div class="button-group">
          <button @click="flyToChina">Fly to China</button>
          <button @click="flyToWorld">Fly to World</button>
        </div>
        <div class="button-group">
          <button @click="zoomIn()">Zoom In</button>
          <button @click="zoomOut()">Zoom Out</button>
        </div>
      </div>

      <div class="panel-section">
        <h4>Current Position</h4>
        <div class="info-row">
          <span>Lon:</span>
          <span>{{ cameraPosition.longitude.toFixed(4) }}</span>
        </div>
        <div class="info-row">
          <span>Lat:</span>
          <span>{{ cameraPosition.latitude.toFixed(4) }}</span>
        </div>
        <div class="info-row">
          <span>Height:</span>
          <span>{{ formatHeight(cameraPosition.height) }}</span>
        </div>
      </div>

      <div class="panel-section">
        <h4>Click Position</h4>
        <div v-if="clickedPosition" class="info-row">
          <span>Lon:</span>
          <span>{{ clickedPosition.longitude.toFixed(4) }}</span>
        </div>
        <div v-if="clickedPosition" class="info-row">
          <span>Lat:</span>
          <span>{{ clickedPosition.latitude.toFixed(4) }}</span>
        </div>
        <div v-else class="info-row hint">Click on the globe to get position</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useViewer, useCamera, useEvents, cartesianToLngLat } from '@frontend/cesium/composables'

// Container ref
const container = ref()

// Cesium Ion Token (从环境变量获取，或使用默认值)
const ionToken = import.meta.env.VITE_CESIUM_ION_TOKEN || ''

// Initialize viewer
const { viewer, isReady, error } = useViewer(container, {
  ionToken,
  viewerOptions: {
    infoBox: true,
    selectionIndicator: true
  }
})

// Camera controls
const { position: cameraPosition, flyTo, zoomIn, zoomOut } = useCamera(viewer)

// Events
const { onClick } = useEvents(viewer)

// Clicked position
const clickedPosition = ref(null)

// Handle click events
onClick((event) => {
  if (event.cartesian) {
    clickedPosition.value = cartesianToLngLat(event.cartesian)
  }
})

// Fly to China
const flyToChina = () => {
  flyTo(116.3, 39.9, 1000000, 2)
}

// Fly to World view
const flyToWorld = () => {
  flyTo(0, 20, 20000000, 3)
}

// Format height
const formatHeight = (height) => {
  if (height > 1000000) {
    return `${(height / 1000000).toFixed(2)} Mm`
  } else if (height > 1000) {
    return `${(height / 1000).toFixed(2)} km`
  }
  return `${height.toFixed(0)} m`
}

// Log errors
watch(error, (err) => {
  if (err) {
    console.error('Cesium error:', err)
  }
})
</script>

<style scoped>
.cesium-demo {
  width: 100%;
  height: 100vh;
  position: relative;
}

.cesium-container {
  width: 100%;
  height: 100%;
}

.control-panel {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 280px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  padding: 16px;
  z-index: 100;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.status.ready {
  background: #e8f5e9;
  color: #2e7d32;
}

.status.loading {
  background: #fff3e0;
  color: #ef6c00;
}

.panel-section {
  margin-bottom: 16px;
}

.panel-section h4 {
  margin: 0 0 8px 0;
  font-size: 13px;
  font-weight: 500;
  color: #666;
}

.button-group {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.button-group button {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.button-group button:hover {
  background: #f5f5f5;
  border-color: #1976d2;
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 4px 0;
}

.info-row span:first-child {
  color: #666;
}

.info-row span:last-child {
  font-family: monospace;
  color: #333;
}

.info-row.hint {
  color: #999;
  font-style: italic;
}
</style>
