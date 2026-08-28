<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ lines: string[] }>();

/** SSR 先显示第一行，水合后从"删除"开始循环打字 */
const display = ref(props.lines[0] ?? '');

let lineIndex = 0;
let charIndex = props.lines[0]?.length ?? 0;
let deleting = true;
let timer: ReturnType<typeof setTimeout> | undefined;

function tick() {
  const line = props.lines[lineIndex] ?? '';
  if (!deleting) {
    charIndex += 1;
    display.value = line.slice(0, charIndex);
    if (charIndex >= line.length) {
      deleting = true;
      timer = setTimeout(tick, 2400);
      return;
    }
    timer = setTimeout(tick, 130 + Math.random() * 90);
  } else {
    charIndex -= 1;
    display.value = line.slice(0, charIndex);
    if (charIndex <= 0) {
      deleting = false;
      lineIndex = (lineIndex + 1) % props.lines.length;
      timer = setTimeout(tick, 600);
      return;
    }
    timer = setTimeout(tick, 45);
  }
}

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || props.lines.length === 0) return;
  timer = setTimeout(tick, 2200);
});

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <span>
    <span aria-hidden="true">{{ display }}</span>
    <span
      class="ml-1 inline-block h-[0.95em] w-[3px] translate-y-[0.12em] animate-pulse rounded-full bg-accent align-baseline"
      aria-hidden="true"
    ></span>
    <span class="sr-only">{{ lines.join('；') }}</span>
  </span>
</template>
