# 拾光志 · 个人博客

一座静态优先的个人生活档案馆：**Astro 7** 出 HTML，**Vue 3** 岛屿负责交互，**Tailwind CSS v4** 排版，内容全部来自本地文件。仓库即站点，无数据库、无评论、无追踪脚本。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 框架 | Astro 7.2.8（静态生成，Rust 编译器 + Vite 8） |
| 交互 | Vue 3.5（`@astrojs/vue` 岛屿架构） |
| 样式 | Tailwind CSS 4.3（`@tailwindcss/vite` + CSS 变量语义主题） |
| 内容 | Astro Content Collections（本地 Markdown + zod schema） |
| 字体 | 自托管 Variable 字体：Space Grotesk / Noto Sans SC / JetBrains Mono |
| 地图 | Leaflet + CARTO 免费底图（免 Key） |
| 其它 | @astrojs/rss、@astrojs/sitemap、Shiki 双主题代码高亮、Phosphor 图标 |

## 常用命令

```bash
npm install        # 安装依赖
npm run dev        # 开发服务器 http://localhost:4321
npm run build      # 产出 dist/
npm run preview    # 本地预览构建结果
npm run check      # astro check 类型检查
```

## 换成你自己的站点（★ 只改配置文件 ★）

1. **站点身份**：编辑 `src/config/site.ts` —— 站名、作者、社交链接、导航、页脚、开屏文案全在这里
2. **正式域名**：`astro.config.mjs` 的 `site` 与 `site.ts` 的 `url`、`public/robots.txt` 三处同步修改
3. **关于页**：编辑 `src/config/about.ts`
4. **开屏背景图**：替换 `public/images/hero.jpg`

## 日常使用

### 写文章

在 `src/content/blog/` 新建 `my-post.md`：

```yaml
---
title: '文章标题'
description: '一句话摘要'
date: 2026-09-01
category: '技术'          # 分类（列表页 Tab 自动收集）
tags: ['Astro']           # 可选
mood: 'quiet'             # 可选：quiet/thoughtful/inspired/happy...
cover: '/images/covers/xxx.jpg'  # 可选，图片放 public/images/covers/
featured: true            # 可选，首页精选优先展示
visibility: 'public'      # public | hidden（hidden 不出现在列表/归档/RSS）
---
```

正文即标准 Markdown（GFM 表格、任务清单、代码块开箱即用，代码高亮亮暗自适应）。

### 加照片

1. 图片放进 `src/assets/photos/`（走 astro:assets 自动优化）
2. 在 `src/data/photos.ts` 登记一条元数据（标题/日期/相机/镜头/胶卷/参数/地点）

### 加足迹

在 `src/data/places.ts` 加一行 `{ name, lat, lng, date, description }`。

### 加歌

把 mp3 放进 `public/music/`，在 `src/data/playlist.ts` 把 `src` 改为 `/music/文件名.mp3`。

## 架构与扩展

- **页面**：`src/pages/` 下每个 `.astro` 一个路由；导航由 `site.ts` 的 `nav` 数组驱动，加页面 = 加组件 + 加一项（`enabled` 控制显隐）
- **交互组件**：`src/components/vue/` 下的岛屿，水合时机按需选择（`client:load` / `client:visible`），静态内容一律留在 Astro 层
- **数据**：文章走 Content Collections；相册/足迹/歌单是纯 TS 数据模块；新增内容类型 = 新增一个数据文件
- **主题**：`src/styles/global.css` 里 `:root` / `.dark` 两组语义变量，组件只消费 `bg-bg text-fg text-accent` 等语义类

⚠️ **已知约束**：不要在 Vue 岛屿里使用 `<Teleport to="body">`（Astro 7 岛屿 SSR 水合会破坏前序 DOM）；用 `position: fixed` + 岛屿容器 `display: contents` 等价实现。Vue `<Transition>` 建议显式传 `:duration`，避免在减动效环境下 transitionend 不触发导致元素无法卸载。

## 目录结构

```
src/
├─ styles/global.css      # 设计系统（语义变量/玻璃卡片/胶片颗粒/prose）
├─ config/                # ★ site.ts 站点身份 / about.ts 关于页
├─ content.config.ts      # blog 集合 schema
├─ content/blog/          # Markdown 文章
├─ data/                  # photos / places / playlist
├─ layouts/BaseLayout.astro
├─ components/astro/      # 静态组件（Navbar/Footer/PostCard...）
├─ components/vue/        # 交互岛屿（播放器/搜索/TOC/Lightbox/地图/打字机）
├─ composables/usePlayer.ts
├─ utils/                 # 日期/阅读时长/文章工具
└─ pages/                 # 首页/写作/归档/相册/足迹/关于/404/rss
```

## 部署

纯静态输出，`npm run build` 后把 `dist/` 扔到任意静态托管（Vercel / Netlify / Cloudflare Pages / GitHub Pages / Nginx）即可。部署前记得改正式域名（见上）。
