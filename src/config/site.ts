export const SITE = {
  title: '纸墨札记',
  enTitle: 'INK & PAPER',
  journalEdition: 'OPEN ARCHIVE',
  tagline: '克制、清晰、可长期阅读的纯白高对比学术期刊静态刊物。',
  description:
    'Science / Nature 风格纯白底高对比学术期刊静态博客，基于 Astro 7、MDX、Tailwind CSS v4、KaTeX 与 Pagefind 构建。',
  author: '缪雨轩',
  url: 'https://example.com',
  lang: 'zh-CN',
  /**
   * 外部字体 CDN 链接：默认使用国内与海外均可稳定访问的 Google Fonts 镜像（fonts.loli.net）。
   * 如需切换官方源或自建镜像，仅需修改此 URL。
   */
  fontPreconnectOrigins: ['https://fonts.loli.net', 'https://gstatic.loli.net'],
  fontStylesheetUrl:
    'https://fonts.loli.net/css2?family=Playfair+Display:ital,wght@0,600..700;1,600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400&family=Noto+Serif+SC:wght@400;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
  nav: [
    { label: '文章', href: '/' },
    { label: '标签', href: '/tags/' },
    { label: '搜索', href: '/search/' },
    { label: '关于', href: '/about/' },
  ],
} as const;
