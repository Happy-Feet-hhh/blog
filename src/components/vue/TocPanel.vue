<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

/**
 * 目录面板：直接扫描文章容器的 h2-h4 生成（同 spring_blogs 的 DOM 方案），
 * 不依赖 Markdown slug 算法；IntersectionObserver 做滚动高亮。
 */
const items = ref<TocItem[]>([]);
const activeId = ref('');
let observer: IntersectionObserver | undefined;

onMounted(() => {
  const article = document.getElementById('article-body');
  if (!article) return;

  const headings = article.querySelectorAll('h2, h3, h4');
  items.value = Array.from(headings).map((h, i) => {
    if (!h.id) h.id = `heading-${i}`;
    return {
      id: h.id,
      text: (h.textContent ?? '').replace(/#$/, '').trim(),
      level: Number(h.tagName[1]),
    };
  });

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeId.value = entry.target.id;
      }
    },
    { rootMargin: '-90px 0px -68% 0px', threshold: 0 },
  );
  headings.forEach((h) => observer?.observe(h));
});

onBeforeUnmount(() => observer?.disconnect());

function jump(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
</script>

<template>
  <nav v-if="items.length" aria-label="目录">
    <p class="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-fg-muted">
      目录
    </p>
    <ul class="space-y-0.5 border-l border-line">
      <li v-for="item in items" :key="item.id">
        <button
          type="button"
          class="block w-full truncate text-left text-sm transition-colors"
          :class="[
            item.level === 2 ? 'pl-4' : item.level === 3 ? 'pl-8' : 'pl-12',
            activeId === item.id
              ? 'font-medium text-accent-strong'
              : 'text-fg-muted hover:text-fg',
          ]"
          @click="jump(item.id)"
        >
          {{ item.text }}
        </button>
      </li>
    </ul>
  </nav>
</template>
