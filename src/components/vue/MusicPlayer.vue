<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { playlist } from '../../data/playlist';
import { formatTime, usePlayer } from '../../composables/usePlayer';

const {
  state,
  current,
  initOnClient,
  toggle,
  next,
  prev,
  seek,
  setVolume,
  selectTrack,
} = usePlayer();

onMounted(initOnClient);

const progress = computed({
  get: () => (state.duration ? (state.currentTime / state.duration) * 100 : 0),
  set: (value) => seek((value / 100) * state.duration),
});

function onProgressInput(event: Event) {
  progress.value = Number((event.target as HTMLInputElement).value);
}

function onVolumeInput(event: Event) {
  setVolume(Number((event.target as HTMLInputElement).value));
}
</script>

<template>
  <div class="fixed right-5 bottom-5 z-[60] flex flex-col items-end gap-3">
    <!-- 失败/自动播放提示 -->
    <Transition name="fade" :duration="300">
      <p
        v-if="state.notice"
        role="status"
        class="glass-card max-w-[300px] rounded-full px-4 py-2 text-xs text-fg-muted"
      >
        {{ state.notice }}
      </p>
    </Transition>

    <!-- 播放列表抽屉 -->
    <Transition name="drawer" :duration="300">
      <div v-show="state.expanded" class="glass-card w-[320px] p-4">
        <div class="mb-2 flex items-center justify-between">
          <p class="font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
            播放列表 · {{ playlist.length }}
          </p>
          <button
            type="button"
            class="grid size-7 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg"
            aria-label="收起播放列表"
            @click="state.expanded = false"
          >
            <i class="ph ph-caret-down" aria-hidden="true"></i>
          </button>
        </div>

        <ul class="max-h-56 space-y-0.5 overflow-y-auto">
          <li v-for="(track, i) in playlist" :key="track.id">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors"
              :class="
                i === state.index
                  ? 'bg-bg-soft text-accent-strong'
                  : 'text-fg-muted hover:bg-bg-soft hover:text-fg'
              "
              @click="selectTrack(i)"
            >
              <i
                :class="
                  i === state.index && state.playing
                    ? 'ph-fill ph-record'
                    : 'ph ph-music-notes'
                "
                class="shrink-0"
                aria-hidden="true"
              ></i>
              <span class="flex-1 truncate">{{ track.title }}</span>
              <span class="font-mono text-[11px] opacity-60">{{ track.artist }}</span>
            </button>
          </li>
        </ul>

        <div class="mt-3 flex items-center gap-2 border-t border-line pt-3">
          <i
            :class="state.volume === 0 ? 'ph ph-speaker-slash' : 'ph ph-speaker-high'"
            class="text-fg-muted"
            aria-hidden="true"
          ></i>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            :value="state.volume"
            class="w-full"
            aria-label="音量"
            @input="onVolumeInput"
          />
        </div>
      </div>
    </Transition>

    <!-- 胶囊主条 -->
    <div class="glass-card flex items-center gap-2 rounded-full py-2 pr-3 pl-2">
      <button
        type="button"
        class="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-[#17211b] transition-transform active:scale-95"
        :aria-label="state.playing ? '暂停' : '播放'"
        @click="toggle"
      >
        <i
          :class="
            state.loading
              ? 'ph ph-circle-notch animate-spin'
              : state.playing
                ? 'ph-fill ph-pause'
                : 'ph-fill ph-play'
          "
          class="text-lg"
          aria-hidden="true"
        ></i>
      </button>

      <div class="min-w-0 max-w-[130px] sm:max-w-[180px]">
        <p class="truncate text-sm leading-tight font-medium">
          {{ current?.title ?? '播放列表为空' }}
        </p>
        <p class="truncate font-mono text-[11px] leading-tight text-fg-muted">
          {{ current?.artist ?? '' }}
        </p>
      </div>

      <div class="hidden items-center gap-2 sm:flex">
        <span class="font-mono text-[11px] text-fg-muted">
          {{ formatTime(state.currentTime) }}
        </span>
        <input
          type="range"
          min="0"
          max="100"
          step="0.1"
          :value="progress"
          class="w-24"
          aria-label="播放进度"
          @input="onProgressInput"
        />
        <span class="font-mono text-[11px] text-fg-muted">
          {{ formatTime(state.duration) }}
        </span>
      </div>

      <div class="flex items-center">
        <button
          type="button"
          class="grid size-8 place-items-center rounded-full text-fg-muted transition-colors hover:text-accent-strong"
          aria-label="上一首"
          @click="prev"
        >
          <i class="ph ph-skip-back" aria-hidden="true"></i>
        </button>
        <button
          type="button"
          class="grid size-8 place-items-center rounded-full text-fg-muted transition-colors hover:text-accent-strong"
          aria-label="下一首"
          @click="next"
        >
          <i class="ph ph-skip-forward" aria-hidden="true"></i>
        </button>
        <button
          type="button"
          class="grid size-8 place-items-center rounded-full text-fg-muted transition-colors hover:text-accent-strong"
          :aria-label="state.expanded ? '收起播放列表' : '展开播放列表'"
          :aria-expanded="state.expanded"
          @click="state.expanded = !state.expanded"
        >
          <i class="ph ph-playlist text-lg" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.drawer-enter-active,
.drawer-leave-active,
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
  transform-origin: bottom right;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
