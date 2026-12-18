// XML Sitemap：静态页面来自 routes.ts，文章来自内容集合。域名统一取自 site.ts。
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ROUTES } from '@/data/routes';
import { abs } from '@/data/site';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  const items = [
    ...ROUTES.map((r) => ({ loc: abs(r.path), lastmod: r.lastmod!, changefreq: r.changefreq, priority: r.priority })),
    ...posts.map((p) => ({ loc: abs(`/articles/${p.id}/`), lastmod: p.data.updated, changefreq: 'monthly', priority: 0.6 })),
  ];
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    items.map((i) => `  <url><loc>${i.loc}</loc><lastmod>${i.lastmod}</lastmod><changefreq>${i.changefreq}</changefreq><priority>${i.priority.toFixed(1)}</priority></url>`).join('\n') +
    `\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
