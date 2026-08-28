/** 通用格式化工具 */

/** 卡片/列表用短日期：2026.08.28 */
export function formatDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

/** 详情页用中文长日期：2026 年 8 月 28 日 */
export function formatDateCN(d: Date): string {
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

/** 阅读时长：中文按字数（400 字/分钟），英文按词数（220 词/分钟） */
export function readingMinutes(text: string): number {
  const cjk = (text.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const latinWords = (text.match(/[a-zA-Z]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 400 + latinWords / 220));
}

const MOOD_MAP: Record<string, string> = {
  quiet: '安静',
  thoughtful: '思考',
  observant: '观察',
  inspired: '灵感',
  happy: '愉快',
  calm: '平和',
  curious: '好奇',
};

/** 情绪英文标签转中文；未知值原样返回 */
export function moodLabel(mood?: string): string | undefined {
  if (!mood) return undefined;
  return MOOD_MAP[mood] ?? mood;
}
