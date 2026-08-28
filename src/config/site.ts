/**
 * ★ 站点身份唯一入口 ★
 * 改这一个文件就能完成“换成你的博客”：站名、作者、社交、导航、页脚、开屏文案。
 * 页面开关（enabled）参考了 spring_blogs 的 page.*.enable 模式：
 * 未来新增页面（恋爱纪实 / 成就墙 / 便签 / 留言板…）时，往 nav 里加一项即可。
 */

export interface NavItem {
  label: string;
  en: string;
  href: string;
  enabled: boolean;
}

export interface SocialLink {
  label: string;
  href: string;
  /** 对应 @phosphor-icons/web 的图标名（ph-xxx） */
  icon: string;
}

export const site = {
  // TODO: 换成你自己的信息
  name: 'HappyFeetの小屋',
  /** 导航栏站名旁的小字，留空则不显示 */
  nameEn: '',
  tagline: '生活档案馆',
  description: '一座小小的个人生活档案馆：存放写作、胶片与足迹。',
  author: 'HappyFeet',
  /** 与 astro.config.mjs 的 site 保持一致 */
  url: 'https://happy-feet-hhh.github.io',
  locale: 'zh-CN',

  nav: [
    { label: '首页', en: 'Home', href: '/', enabled: true },
    { label: '文章', en: 'Writing', href: '/writing', enabled: true },
    { label: '归档', en: 'Archive', href: '/archive', enabled: true },
    { label: '相册', en: 'Gallery', href: '/gallery', enabled: true },
    { label: '足迹', en: 'Footprints', href: '/footprints', enabled: true },
    { label: '关于', en: 'About', href: '/about', enabled: true },
    // 扩展示例：页面做好后把 enabled 改为 true 即可出现在导航
    // { label: '恋爱纪实', en: 'Love', href: '/love', enabled: false },
  ] as NavItem[],

  socials: [
    { label: 'GitHub', href: 'https://github.com/yourname', icon: 'ph-github-logo' },
    { label: '邮箱', href: 'mailto:hi@example.com', icon: 'ph-envelope-simple' },
    { label: 'RSS', href: '/rss.xml', icon: 'ph-rss' },
  ] as SocialLink[],

  hero: {
    image: '/images/hero1.jpg',
    /** 头像胶囊芯片（圆形裁切），留空则不显示 */
    avatar: '/images/zutomayo.jpg',
    /** 头像芯片里的一行简介 */
    bio: '个人博客 / 生活记录 / 彩色相册',
    alt: '开屏背景',
    /** 打字机轮播行，建议每行不超过 14 字 */
    lines: ['拥抱变化，保持纯粹', '这里存放文字、胶片与足迹', '慢慢逛，别着急'],
    subtitle: '写一点代码，拍一些照片，记下那些普通但值得被留下的日子。',
  },

  footer: {
    quote: '把日子过成可以反复翻阅的档案。',
    startYear: 2026,
    /** 留空则不渲染备案行 */
    beian: '',
    beianUrl: '',
  },
} as const;
