import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://clash.lingdongyungw.com';

// 构建完成后，给 Markdown 正文里没有声明 rel 的站外链接补上 rel / target。
// （组件里的站外链接与推广链接都已自带 rel，这里只兜底文章正文。）
function externalLinks() {
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name);
      return e.isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
    });
  return {
    name: 'external-links',
    hooks: {
      'astro:build:done': ({ dir }) => {
        let n = 0;
        for (const file of walk(fileURLToPath(dir))) {
          const html = fs.readFileSync(file, 'utf8');
          const out = html.replace(/<a\s([^>]*?)>/g, (m, attrs) => {
            const href = /href="(https?:\/\/[^"]+)"/.exec(attrs);
            if (!href || href[1].startsWith(SITE_URL) || /\srel=|^rel=/.test(attrs)) return m;
            n++;
            return `<a ${attrs} rel="noopener nofollow" target="_blank">`;
          });
          if (out !== html) fs.writeFileSync(file, out);
        }
        console.log(`[external-links] 已为 ${n} 个站外链接补充 rel`);
      },
    },
  };
}

// 静态生成（SSG）：全部正文直接输出为 HTML，不依赖客户端渲染。
export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    // 样式表约 28 KB（压缩后约 6 KB），直接内联，省掉一次阻塞渲染的请求
    inlineStylesheets: 'always',
  },
  integrations: [externalLinks()],
  devToolbar: { enabled: false },
  server: { port: 4331 },
});
