<script setup lang="ts">
import { onMounted, ref } from 'vue';

const dark = ref(false);

onMounted(() => {
  dark.value = document.documentElement.classList.contains('dark');
});

function toggle() {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  localStorage.setItem('theme', dark.value ? 'dark' : 'light');
}
</script>

<template>
  <button
    type="button"
    class="grid size-8 place-items-center rounded-full text-fg-muted transition-colors hover:text-accent-strong"
    :aria-label="dark ? '切换到亮色模式' : '切换到暗色模式'"
    :aria-pressed="dark"
    @click="toggle"
  >
    <i :class="dark ? 'ph ph-sun' : 'ph ph-moon'" class="text-lg" aria-hidden="true"></i>
  </button>
</template>
