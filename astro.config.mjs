// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { rehypeKatexSatteri } from './src/plugins/rehype-katex-satteri.mjs';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // TODO: 部署时改成你的正式域名（sitemap / RSS / canonical 都依赖它）
  site: 'https://happy-feet-hhh.github.io',
  // GitHub Pages 子路径部署（仓库 Happy-Feet-hhh/blog）
  base: '/blog',
  integrations: [vue(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    processor: satteri({
      hastPlugins: [rehypeKatexSatteri],
      features: {
        // 旧博客（Fuwari）文章用到：LaTeX 数学公式、内嵌 HTML、Obsidian wikilink
        math: true,
        rawHtml: true,
        wikilinks: true,
      },
    }),
    shikiConfig: {
      // 亮暗双主题：输出内联 CSS 变量，由 global.css 中的 .dark 规则切换
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
