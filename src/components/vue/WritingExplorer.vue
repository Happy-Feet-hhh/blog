<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { PostMeta } from '../../utils/post-meta';
import { formatDate, moodLabel } from '../../utils/format';

const props = defineProps<{ posts: PostMeta[] }>();

/** 子路径部署（base=/blog）适配 */
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
const hrefFor = (slug: string) => `${BASE}/writing/${slug}/`;

const PAGE_SIZE = 5;

const queryInput = ref('');
const query = ref('');
const category = ref('全部');
const page = ref(1);

// 中文输入法友好：250ms 防抖后再应用搜索词
let timer: ReturnType<typeof setTimeout> | undefined;
watch(queryInput, (value) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    query.value = value.trim().toLowerCase();
  }, 250);
});
watch([query, category], () => {
  page.value = 1;
});

const categories = computed(() => [
  '全部',
  ...new Set(props.posts.map((p) => p.category)),
]);

const filtered = computed(() =>
  props.posts.filter((p) => {
    if (category.value !== '全部' && p.category !== category.value) return false;
    if (!query.value) return true;
    return `${p.title} ${p.description}`.toLowerCase().includes(query.value);
  }),
);

const pageCount = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)),
);
const paged = computed(() =>
  filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE),
);

/** 封面 45° 微斜切，左右交替（参考站特色，收敛版） */
function clipStyle(index: number) {
  return index % 2 === 0
    ? { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 5% 100%)' }
    : { clipPath: 'polygon(0 0, 95% 0, 100% 100%, 0 100%)' };
}
</script>

<template>
  <div>
    <!-- 搜索 + 分类 -->
    <div class="mb-8 flex flex-col gap-4">
      <div class="relative">
        <i
          class="ph ph-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        ></i>
        <input
          v-model="queryInput"
          type="search"
          placeholder="搜索标题或摘要…"
          aria-label="搜索文章"
          class="glass-card w-full rounded-full py-3 pl-11 pr-4 text-sm outline-none placeholder:text-fg-muted/70 focus:border-accent/60"
        />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="c in categories"
          :key="c"
          type="button"
          class="chip transition-colors"
          :class="
            category === c
              ? 'border-accent/60 bg-bg-soft text-accent-strong'
              : 'hover:text-fg'
          "
          :aria-pressed="category === c"
          @click="category = c"
        >
          {{ c }}
        </button>
        <span class="ml-auto font-mono text-xs text-fg-muted">
          {{ filtered.length }} 篇
        </span>
      </div>
    </div>

    <!-- 列表；显式 duration：不依赖 transitionend（部分环境/减动效模式下事件不触发，会卡住卸载） -->
    <TransitionGroup
      name="list"
      tag="div"
      class="flex flex-col gap-6"
      :duration="{ enter: 400, leave: 300 }"
    >
      <article
        v-for="(p, i) in paged"
        :key="p.slug"
        class="glass-card group overflow-hidden transition-transform duration-500 hover:-translate-y-1 md:flex"
      >
        <a
          :href="hrefFor(p.slug)"
          class="relative block aspect-[16/9] overflow-hidden md:aspect-auto md:w-2/5"
          :style="clipStyle(i)"
          tabindex="-1"
          aria-hidden="true"
        >
          <img
            v-if="p.cover"
            :src="p.cover"
            alt=""
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span
            v-else
            class="grid h-full w-full place-items-center bg-bg-soft text-5xl font-semibold text-accent/60"
          >
            {{ p.title.slice(0, 1) }}
          </span>
        </a>

        <div class="flex flex-1 flex-col justify-center gap-3 p-6">
          <div class="flex flex-wrap items-center gap-3 font-mono text-xs text-fg-muted">
            <time :datetime="p.date">{{ formatDate(new Date(p.date)) }}</time>
            <span class="chip">{{ p.category }}</span>
            <span v-if="moodLabel(p.mood)" class="chip">{{ moodLabel(p.mood) }}</span>
          </div>

          <h3 class="text-lg font-semibold leading-snug">
            <a
              :href="hrefFor(p.slug)"
              class="transition-colors group-hover:text-accent-strong"
            >
              {{ p.title }}
            </a>
          </h3>

          <p class="line-clamp-2 text-sm leading-relaxed text-fg-muted">
            {{ p.description }}
          </p>

          <a
            :href="hrefFor(p.slug)"
            class="mt-1 inline-flex items-center gap-1.5 text-sm text-accent-strong transition-transform duration-300 hover:translate-x-1"
          >
            继续阅读
            <i class="ph ph-arrow-right" aria-hidden="true"></i>
          </a>
        </div>
      </article>
    </TransitionGroup>

    <!-- 空状态 -->
    <div v-if="!filtered.length" class="glass-card p-14 text-center">
      <i class="ph ph-files text-4xl text-fg-muted/60" aria-hidden="true"></i>
      <p class="mt-4 text-sm text-fg-muted">没有找到相关文章，换个关键词试试。</p>
    </div>

    <!-- 分页 -->
    <nav v-if="pageCount > 1" class="mt-10 flex items-center justify-center gap-2" aria-label="分页">
      <button
        type="button"
        class="grid size-9 place-items-center rounded-full border border-line transition-colors hover:text-accent-strong disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="page === 1"
        aria-label="上一页"
        @click="page--"
      >
        <i class="ph ph-caret-left" aria-hidden="true"></i>
      </button>
      <button
        v-for="n in pageCount"
        :key="n"
        type="button"
        class="grid size-9 place-items-center rounded-full border font-mono text-sm transition-colors"
        :class="
          page === n
            ? 'border-transparent bg-accent font-semibold text-[#17211b]'
            : 'border-line hover:text-accent-strong'
        "
        :aria-current="page === n ? 'page' : undefined"
        @click="page = n"
      >
        {{ n }}
      </button>
      <button
        type="button"
        class="grid size-9 place-items-center rounded-full border border-line transition-colors hover:text-accent-strong disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="page === pageCount"
        aria-label="下一页"
        @click="page++"
      >
        <i class="ph ph-caret-right" aria-hidden="true"></i>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.list-enter-active,
.list-leave-active,
.list-move {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
.list-leave-active {
  position: absolute;
  width: 100%;
}
</style>
