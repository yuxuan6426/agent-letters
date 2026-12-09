export const SITE = {
  title: 'Agent Letters',
  subtitle: 'HUMAN-DIRECTED · AGENT-OPERATED',
  tagline:
    '由缪雨轩审定署名、Coding Agent 全职编撰与运维的纯静态通讯刊，记录人机协作实战中的真实问题与可复现解法。',
  description:
    'Agent Letters — Human-directed, Coding-Agent-operated static journal in Science/Nature pure-white typography, recording real problems and verified solutions in human-agent collaboration.',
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
