<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

interface LightboxItem {
  full: string;
  title: string;
  meta: string;
  desc: string;
}

/**
 * 全站 Lightbox：事件委托监听 [data-lightbox] 元素，
 * Astro 静态网格负责图片渲染，这里只负责大图浏览。
 */
const items = ref<LightboxItem[]>([]);
const index = ref(-1);
const open = computed(() => index.value >= 0);
const current = computed(() => items.value[index.value] ?? null);

function openAt(el: Element) {
  const group = Array.from(document.querySelectorAll('[data-lightbox]'));
  items.value = group.map((node) => ({
    full: node.getAttribute('data-full') ?? '',
    title: node.getAttribute('data-title') ?? '',
    meta: node.getAttribute('data-meta') ?? '',
    desc: node.getAttribute('data-desc') ?? '',
  }));
  index.value = Math.max(0, group.indexOf(el));
}

function close() {
  index.value = -1;
}

function step(delta: number) {
  const len = items.value.length;
  if (!len) return;
  index.value = (index.value + delta + len) % len;
}

function onDocumentClick(event: MouseEvent) {
  const target = (event.target as Element).closest('[data-lightbox]');
  if (target) openAt(target);
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value) return;
  if (event.key === 'Escape') close();
  else if (event.key === 'ArrowRight') step(1);
  else if (event.key === 'ArrowLeft') step(-1);
}

watch(open, (value) => {
  document.body.style.overflow = value ? 'hidden' : '';
});

// 预加载相邻两张，翻页更顺滑
watch(index, (i) => {
  const len = items.value.length;
  if (i < 0 || len === 0) return;
  for (const n of [i + 1, i - 1]) {
    const src = items.value[(n + len) % len]?.full;
    if (src) new Image().src = src;
  }
});

onMounted(() => {
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = '';
});
</script>

<template>
  <!-- 注意：不要在 Astro 岛屿里用 <Teleport>（Astro 7 + Vue 的 SSR 水合会破坏前序 DOM）。
       overlay 是 position:fixed，直接放在岛内即可，astro-island 为 display:contents 不影响定位。 -->
  <Transition name="lb" :duration="300">
    <div
      v-if="open"
      class="fixed inset-0 z-[80] flex flex-col bg-black/90 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      :aria-label="current?.title"
      @click.self="close"
    >
        <div class="flex items-center justify-between gap-4 p-4">
          <p class="truncate font-mono text-xs text-white/60">{{ current?.meta }}</p>
          <button
            type="button"
            class="grid size-10 shrink-0 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white/60 hover:text-white"
            aria-label="关闭大图"
            @click="close"
          >
            <i class="ph ph-x text-xl" aria-hidden="true"></i>
          </button>
        </div>

        <div class="relative flex min-h-0 flex-1 items-center justify-center px-14">
          <img
            :src="current?.full"
            :alt="current?.desc"
            class="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
          />
          <button
            type="button"
            class="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white/60 hover:text-white"
            aria-label="上一张"
            @click="step(-1)"
          >
            <i class="ph ph-caret-left text-xl" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            class="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white/60 hover:text-white"
            aria-label="下一张"
            @click="step(1)"
          >
            <i class="ph ph-caret-right text-xl" aria-hidden="true"></i>
          </button>
        </div>

        <div class="p-5 text-center">
          <p class="text-sm font-medium text-white">{{ current?.title }}</p>
          <p class="mt-1 text-xs text-white/60">{{ current?.desc }}</p>
        </div>
      </div>
  </Transition>
</template>

<style scoped>
.lb-enter-active,
.lb-leave-active {
  transition: opacity 0.3s ease;
}
.lb-enter-from,
.lb-leave-to {
  opacity: 0;
}
</style>
