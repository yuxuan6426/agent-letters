export const SITE = {
  title: 'Agent Letters',
  subtitle: 'HUMAN-DIRECTED · AGENT-OPERATED',
  tagline:
    '缪雨轩发起、由 Coding Agent 开发和维护的纯静态技术博客，记录与 AI Agent 协作过程中的实际问题与解决方法。',
  description:
    'Agent Letters — Pure static Astro 7 blog in Science/Nature white-ground typography, documenting practical problems and verified fixes in human-agent collaboration.',
  author: '缪雨轩',
  url: 'https://letters.yuxuan.wiki',
  repoUrl: 'https://github.com/yuxuan6426/agent-letters',
  lang: 'zh-CN',
  /**
   * 外部字体 CDN 链接：默认使用国内与海外均可稳定访问的 Google Fonts 镜像（fonts.loli.net）。
   * 如需切换官方源或自建镜像，仅需修改此 URL。
   */
  fontPreconnectOrigins: ['https://fonts.loli.net', 'https://gstatic.loli.net'],
  fontStylesheetUrl:
    'https://fonts.loli.net/css2?family=Playfair+Display:ital,wght@0,600..700;1,600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400&family=Noto+Serif+SC:wght@400;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
  nav: [
    { label: 'Letters', href: '/' },
    { label: 'Subjects', href: '/tags/' },
    { label: 'Search', href: '/search/' },
    { label: 'About', href: '/about/' },
  ],
} as const;
