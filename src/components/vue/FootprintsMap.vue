<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '../../data/places';

/**
 * 足迹地图：Leaflet + CARTO 免 Key 底图，亮暗随主题切换。
 * Leaflet 依赖 window，只能在 onMounted 里动态 import（SSR 友好）。
 * 未来要换高德：只需替换 TILES 与底图初始化逻辑，点位数据结构不变。
 */
const props = defineProps<{ places: Place[] }>();

const el = ref<HTMLDivElement | null>(null);
let map: L.Map | undefined;
let tileLayer: L.TileLayer | undefined;
let themeObserver: MutationObserver | undefined;

const TILES = {
  light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
};
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

function isDark() {
  return document.documentElement.classList.contains('dark');
}

async function applyTiles() {
  if (!map) return;
  const leaflet = await import('leaflet');
  tileLayer?.remove();
  tileLayer = leaflet
    .tileLayer(isDark() ? TILES.dark : TILES.light, {
      attribution: ATTRIBUTION,
      maxZoom: 18,
    })
    .addTo(map);
}

function dotIcon(iconFactory: typeof import('leaflet').divIcon) {
  return iconFactory({
    className: '',
    html: '<span style="display:block;width:14px;height:14px;border-radius:999px;background:#d9865f;border:3px solid rgba(247,248,241,.92);box-shadow:0 0 0 4px rgba(217,134,95,.25)"></span>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
}

onMounted(async () => {
  if (!el.value || props.places.length === 0) return;

  const leaflet = await import('leaflet');
  map = leaflet.map(el.value, { scrollWheelZoom: false });
  await applyTiles();

  const bounds = leaflet.latLngBounds(
    props.places.map((p) => [p.lat, p.lng] as [number, number]),
  );
  for (const place of props.places) {
    leaflet
      .marker([place.lat, place.lng], { icon: dotIcon(leaflet.divIcon) })
      .addTo(map)
      .bindPopup(
        `<strong>${place.name}</strong><br>` +
          `<span style="opacity:.65;font-size:12px;font-family:ui-monospace,monospace">${place.date}</span><br>` +
          `${place.description}`,
      );
  }
  map.fitBounds(bounds.pad(0.3));

  // 底图跟随亮暗主题
  themeObserver = new MutationObserver(() => void applyTiles());
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
});

onBeforeUnmount(() => {
  themeObserver?.disconnect();
  map?.remove();
  map = undefined;
});
</script>

<template>
  <div
    ref="el"
    class="relative z-0 h-[420px] w-full overflow-hidden rounded-3xl border border-line"
    role="application"
    aria-label="足迹地图（可用下方列表查看全部点位）"
  ></div>
</template>
