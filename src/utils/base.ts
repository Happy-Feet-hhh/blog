/**
 * GitHub Pages 子路径部署（base: '/blog'）适配：
 * 站内所有绝对路径都要经过 withBase 包装。
 */
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');

export function withBase(path: string): string {
  if (!path) return BASE || '/';
  // 外部链接、锚点、协议链接原样返回
  if (/^(https?:|mailto:|tel:|#|\/\/)/.test(path)) return path;
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
}
