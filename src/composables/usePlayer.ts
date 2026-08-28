import { computed, reactive } from 'vue';
import { playlist, type Track } from '../data/playlist';

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface PlayerState {
  index: number;
  playing: boolean;
  loading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  expanded: boolean;
  notice: string;
}

/** 模块级单例：播放器是全局唯一岛屿 */
const state = reactive<PlayerState>({
  index: 0,
  playing: false,
  loading: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  expanded: false,
  notice: '',
});

const current = computed<Track | undefined>(() => playlist[state.index]);

let audio: HTMLAudioElement | null = null;
let seekOnLoad = 0;
let initialized = false;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

function showNotice(message: string) {
  state.notice = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    state.notice = '';
  }, 3200);
}

function updateMediaSession() {
  if (
    typeof navigator === 'undefined' ||
    !('mediaSession' in navigator) ||
    typeof MediaMetadata === 'undefined' ||
    !current.value
  ) {
    return;
  }
  navigator.mediaSession.metadata = new MediaMetadata({
    title: current.value.title,
    artist: current.value.artist,
  });
}

function ensureAudio(): HTMLAudioElement {
  if (audio) return audio;
  const el = new Audio();
  el.preload = 'metadata';
  el.volume = state.volume;
  el.addEventListener('loadedmetadata', () => {
    state.duration = Number.isFinite(el.duration) ? el.duration : 0;
    if (seekOnLoad > 0) {
      el.currentTime = seekOnLoad;
      state.currentTime = seekOnLoad;
      seekOnLoad = 0;
    }
  });
  el.addEventListener('timeupdate', () => {
    state.currentTime = el.currentTime;
  });
  el.addEventListener('waiting', () => {
    state.loading = true;
  });
  el.addEventListener('playing', () => {
    state.loading = false;
  });
  el.addEventListener('play', () => {
    state.playing = true;
  });
  el.addEventListener('pause', () => {
    state.playing = false;
  });
  el.addEventListener('ended', () => next());
  el.addEventListener('error', () => {
    state.loading = false;
    if (playlist.length <= 1) {
      showNotice('曲目加载失败，请检查音频地址');
      return;
    }
    showNotice(`「${current.value?.title ?? ''}」加载失败，已切下一首`);
    next();
  });
  audio = el;
  el.src = playlist[state.index]?.src ?? '';
  updateMediaSession();
  return el;
}

/** 仅在客户端执行一次：恢复上次进度 + 系统媒体控制 + 进度落盘 */
function initOnClient() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const savedIndex = Number(localStorage.getItem('player.index') ?? '-1');
  if (
    Number.isInteger(savedIndex) &&
    savedIndex >= 0 &&
    savedIndex < playlist.length
  ) {
    state.index = savedIndex;
  }
  seekOnLoad = Number(localStorage.getItem('player.time') ?? '0') || 0;
  ensureAudio();

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => play());
    navigator.mediaSession.setActionHandler('pause', () => pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => prev());
    navigator.mediaSession.setActionHandler('nexttrack', () => next());
  }

  // 进度持久化：播放中每 3 秒落一次盘
  setInterval(() => {
    if (audio && !audio.paused) {
      localStorage.setItem('player.index', String(state.index));
      localStorage.setItem('player.time', String(Math.floor(audio.currentTime)));
    }
  }, 3000);
}

function load(index: number, autoplay = true) {
  const el = ensureAudio();
  state.index = index;
  state.duration = 0;
  state.currentTime = 0;
  seekOnLoad = 0;
  el.src = playlist[index].src;
  updateMediaSession();
  if (autoplay) {
    el.play().catch(() => showNotice('浏览器阻止了播放，请再按一次播放键'));
  }
}

function play() {
  const el = ensureAudio();
  el.play().catch(() => showNotice('浏览器阻止了播放，请再按一次播放键'));
}

function pause() {
  audio?.pause();
}

function toggle() {
  if (state.playing) pause();
  else play();
}

function next() {
  load((state.index + 1) % playlist.length);
}

function prev() {
  if (audio && audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  load((state.index - 1 + playlist.length) % playlist.length);
}

function seek(time: number) {
  if (audio && Number.isFinite(time)) {
    audio.currentTime = time;
    state.currentTime = time;
  }
}

function setVolume(value: number) {
  state.volume = value;
  if (audio) audio.volume = value;
}

function selectTrack(index: number) {
  if (index !== state.index) load(index);
  else play();
}

export function usePlayer() {
  return {
    state,
    current,
    initOnClient,
    toggle,
    play,
    pause,
    next,
    prev,
    seek,
    setVolume,
    selectTrack,
  };
}
