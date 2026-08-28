/** 文章元数据的跨边界类型：.astro 与 Vue 岛屿共用（纯类型，无运行时依赖）。 */
export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO 字符串，跨序列化边界安全 */
  date: string;
  category: string;
  mood?: string;
  cover?: string;
}
