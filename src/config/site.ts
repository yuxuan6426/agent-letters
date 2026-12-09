export const SITE = {
  title: '纸墨札记',
  enTitle: 'INK & PAPER',
  tagline: '克制、清晰、可长期阅读的黑白学术纸墨静态刊物。',
  description:
    '黑白学术期刊与纸墨印刷风格的纯静态博客，基于 Astro 7、MDX、Tailwind CSS v4、KaTeX 与 Pagefind 构建。',
  author: '缪雨轩',
  url: 'https://example.com',
  lang: 'zh-CN',
  /**
   * 外部字体 CDN 链接：默认使用国内与海外均可稳定访问的 Google Fonts 镜像（fonts.loli.net）。
   * 如需切换官方源或自建镜像，仅需修改此 URL。
   */
  fontPreconnectOrigins: ['https://fonts.loli.net', 'https://gstatic.loli.net'],
  fontStylesheetUrl:
    'https://fonts.loli.net/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400&family=Noto+Serif+SC:wght@400;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
  nav: [
    { label: '文章', href: '/' },
    { label: '标签', href: '/tags/' },
    { label: '搜索', href: '/search/' },
    { label: '关于', href: '/about/' },
  ],
} as const;
