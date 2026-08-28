/**
 * 播放列表（简化版播放器）。
 * 占位曲目使用 SoundHelix 的公开示例音频；正式使用时：
 * 1. 把 mp3 放进 public/music/
 * 2. 把 src 改成 '/music/你的文件.mp3'
 */
export interface Track {
  id: string;
  title: string;
  artist: string;
  src: string;
}

export const playlist: Track[] = [
  {
    id: 'demo-1',
    title: '示例曲目一',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'demo-2',
    title: '示例曲目二',
    artist: 'SoundHelix',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
];
