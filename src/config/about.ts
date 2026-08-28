/** 关于页数据：全部本地驱动，改这里即可。 */

export interface TimelineItem {
  period: string;
  title: string;
  org: string;
  description: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface NowCard {
  label: string;
  value: string;
}

export const about = {
  greeting: '你好，我是阿禾',
  role: '开发者 / 摄影爱好者',
  bio: [
    '白天写代码，晚上整理照片，周末带着胶片机出门闲逛。比起追逐新东西，我更喜欢把值得留下的瞬间归档：一篇文章、一张底片、一段路。',
    '这座档案馆是我的小实验：用 Astro 与 Vue 搭的静态站点，内容全部来自本地文件，安静、快速、可以长期维护。',
  ],
  skills: [
    { group: '开发', items: ['TypeScript', 'Vue 3', 'Astro', 'Node.js', 'Rust（入门中）'] },
    { group: '摄影', items: ['135 胶片', '街头扫街', '风光', '银盐自冲（学习中）'] },
    { group: '工具', items: ['Neovim', 'Obsidian', 'Vite', 'Tailwind CSS'] },
  ] as SkillGroup[],
  timeline: [
    {
      period: '2024 - 至今',
      title: '独立开发与写作',
      org: '自己的小工作室',
      description: '维护开源小工具，写技术笔记与生活随笔，运营这座档案馆。',
    },
    {
      period: '2021 - 2024',
      title: '前端工程师',
      org: '某互联网公司',
      description: '负责中后台与官网建设，主导组件库与工程化改造。',
    },
    {
      period: '2017 - 2021',
      title: '计算机科学与技术 · 本科',
      org: '某大学',
      description: '在实验室里第一次接触 Web，从此一发不可收拾。',
    },
  ] as TimelineItem[],
  now: [
    { label: '在读', value: '《夜航西飞》' },
    { label: '在做', value: '整理 2026 上半年底片' },
    { label: '在听', value: 'City Pop 电台' },
  ] as NowCard[],
  contact: '想交换底片或聊聊代码，欢迎发邮件。',
} as const;
