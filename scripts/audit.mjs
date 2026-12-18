// 构建产物自动审计：对 dist/ 做路由、链接、SEO、结构化数据、价格一致性、政策表述、重复内容等检查。
// 用法：npm run build && npm run audit          （只做本地检查）
//       npm run audit:links                      （另外对站外链接逐个发请求核对状态码）
// 发现 FAIL 时退出码为 1。结果同时写入 reports/audit-report.json，供验收报告引用。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const ORIGIN = 'https://clash.lingdongyungw.com';
const EXTERNAL = process.argv.includes('--external');

if (!fs.existsSync(DIST)) {
  console.error('没有找到 dist/，请先运行 npm run build');
  process.exit(1);
}
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const site = await imp('src/data/site.ts');
const plans = await imp('src/data/plans.ts');
const faq = await imp('src/data/faq.ts');
const clients = await imp('src/data/clients.ts');

// ───────── 工具 ─────────
const results = [];
const add = (name, fails, info = '') => {
  results.push({ name, ok: fails.length === 0, fails, info });
};
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, ' ');
const strip = (html) => decode(html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(tag) || [])[1];
const cjk = (s) => (s.match(/[一-鿿]/g) || []).length;

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const toUrlPath = (f) => {
  const rel = path.relative(DIST, f).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
};
const pages = htmlFiles.map((f) => {
  const html = fs.readFileSync(f, 'utf8');
  const main = (/<main[\s\S]*<\/main>/.exec(html) || [''])[0];
  const prose = (/<article class="prose[^"]*"[^>]*>([\s\S]*?)<\/article>\s*(<aside|<\/div>)/.exec(html) || [])[1] || main;
  return {
    file: f,
    url: toUrlPath(f),
    html,
    main,
    title: decode((/<title>([\s\S]*?)<\/title>/.exec(html) || [])[1] || ''),
    desc: decode(attr((/<meta name="description"[^>]*>/.exec(html) || [''])[0], 'content') || ''),
    canonical: attr((/<link rel="canonical"[^>]*>/.exec(html) || [''])[0], 'href') || '',
    robots: attr((/<meta name="robots"[^>]*>/.exec(html) || [''])[0], 'content') || '',
    h1: [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1])),
    text: strip(main),
    proseText: strip(prose),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
  };
});
const byUrl = new Map(pages.map((p) => [p.url, p]));
const indexable = pages.filter((p) => !p.robots.includes('noindex'));
const distHas = (urlPath) => {
  const clean = urlPath.split('#')[0].split('?')[0];
  const p = path.join(DIST, clean);
  if (clean.endsWith('/')) return fs.existsSync(path.join(p, 'index.html'));
  return fs.existsSync(p) && fs.statSync(p).isFile();
};

// ───────── 1 路由与页面数 ─────────
{
  const expected = ['/', '/clash/', '/subscription/', '/airport-guide/', '/pricing/', '/clients/', '/download/', '/clients/clash-verge-rev/', '/clients/clash-meta/', '/clients/mihomo/', '/guides/windows/', '/guides/android/', '/guides/macos/', '/guides/linux/', '/guides/subscription/', '/nodes/', '/about/', '/feedback/', '/articles/', '/announcements/', '/faq/', '/privacy/', '/terms/'];
  const fails = expected.filter((u) => !byUrl.has(u)).map((u) => `缺少页面 ${u}`);
  const articles = pages.filter((p) => /^\/articles\/[^/]+\/$/.test(p.url));
  if (articles.length !== 15) fails.push(`文章数应为 15，实际 ${articles.length}`);
  if (!byUrl.has('/404.html')) fails.push('缺少 404.html');
  add('路由：23 个指定 URL + 15 篇文章 + 404', fails, `共 ${pages.length} 个 HTML 页面`);
}

// ───────── 2 Title / Description / H1 / Canonical ─────────
{
  const fails = [];
  const seenT = new Map(), seenD = new Map();
  for (const p of indexable) {
    if (!p.title) fails.push(`${p.url} 缺少 title`);
    if (p.title.length > 62) fails.push(`${p.url} title 过长（${p.title.length} 字符）：${p.title}`);
    if (seenT.has(p.title)) fails.push(`title 重复：${p.url} 与 ${seenT.get(p.title)}`);
    seenT.set(p.title, p.url);
    if (p.desc.length < 60 || p.desc.length > 170) fails.push(`${p.url} description 长度 ${p.desc.length}，应在 60–170`);
    if (seenD.has(p.desc)) fails.push(`description 重复：${p.url} 与 ${seenD.get(p.desc)}`);
    seenD.set(p.desc, p.url);
    if (p.h1.length !== 1) fails.push(`${p.url} H1 数量为 ${p.h1.length}`);
    if (p.canonical !== ORIGIN + p.url) fails.push(`${p.url} canonical 为 ${p.canonical}`);
    if (!/<html lang="zh-CN"/.test(p.html)) fails.push(`${p.url} 缺少 lang="zh-CN"`);
    if (!/<meta name="viewport"/.test(p.html)) fails.push(`${p.url} 缺少 viewport`);
    for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) if (!p.html.includes(`property="${k}"`)) fails.push(`${p.url} 缺少 ${k}`);
    if (!p.html.includes('name="twitter:card"')) fails.push(`${p.url} 缺少 twitter:card`);
  }
  const h1s = new Map();
  for (const p of indexable) {
    if (h1s.has(p.h1[0])) fails.push(`H1 重复：${p.url} 与 ${h1s.get(p.h1[0])}`);
    h1s.set(p.h1[0], p.url);
    if (p.h1[0] === p.title) fails.push(`${p.url} H1 与 title 完全相同`);
  }
  add('SEO：title、description、H1、canonical、OG、Twitter Card 唯一且完整', fails, `${indexable.length} 个可收录页面`);
}

// ───────── 3 标题层级 ─────────
{
  const fails = [];
  for (const p of pages) {
    const levels = [...p.main.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    let prev = 0;
    for (const l of levels) {
      if (prev && l > prev + 1) { fails.push(`${p.url} 标题层级从 h${prev} 跳到 h${l}`); break; }
      prev = l;
    }
    if (levels[0] !== 1) fails.push(`${p.url} 正文第一个标题不是 h1`);
  }
  add('语义结构：H1→H2→H3 层级不跳级', fails);
}

// ───────── 4 站内链接与锚点（404 检查） ─────────
const external = new Map();
{
  const fails = [];
  let n = 0;
  for (const p of pages) {
    for (const m of p.html.matchAll(/<a\s[^>]*>/g)) {
      const href = attr(m[0], 'href');
      if (href == null) { fails.push(`${p.url} 有不带 href 的 <a>`); continue; }
      if (/^https?:\/\//.test(href)) {
        if (!external.has(href)) external.set(href, { rel: attr(m[0], 'rel') || '', pages: new Set() });
        external.get(href).pages.add(p.url);
        if (!/noopener/.test(attr(m[0], 'rel') || '')) fails.push(`${p.url} 站外链接缺少 rel=noopener：${href}`);
        continue;
      }
      if (href.startsWith('#')) {
        if (href.length > 1 && !p.ids.has(href.slice(1))) fails.push(`${p.url} 页内锚点不存在：${href}`);
        continue;
      }
      if (!href.startsWith('/')) { fails.push(`${p.url} 存在相对链接：${href}`); continue; }
      n++;
      const [pathname, hash] = href.split('#');
      if (!distHas(pathname)) { fails.push(`${p.url} → ${href} 目标不存在（404）`); continue; }
      if (/\/[^/.]+$/.test(pathname)) fails.push(`${p.url} → ${href} 缺少结尾斜杠`);
      if (hash && byUrl.get(pathname) && !byUrl.get(pathname).ids.has(hash)) fails.push(`${p.url} → ${href} 目标页没有该锚点`);
    }
    for (const m of p.html.matchAll(/\s(?:src|srcset)="(\/[^"\s]+)/g)) if (!distHas(m[1])) fails.push(`${p.url} 引用的资源不存在：${m[1]}`);
    for (const m of p.html.matchAll(/<link[^>]+href="(\/[^"]+)"/g)) if (!distHas(m[1])) fails.push(`${p.url} <link> 资源不存在：${m[1]}`);
  }
  add('站内链接：无 404、无失效锚点、结尾斜杠一致', fails, `检查了 ${n} 个站内链接`);
}

// ───────── 5 入链覆盖（每个页面至少被另一页面链接） ─────────
{
  const inbound = new Map(indexable.map((p) => [p.url, 0]));
  for (const p of pages) for (const m of p.main.matchAll(/href="(\/[^"#]*)/g)) if (m[1] !== p.url && inbound.has(m[1])) inbound.set(m[1], inbound.get(m[1]) + 1);
  const fails = [...inbound].filter(([u, c]) => u !== '/' && c < 2).map(([u, c]) => `${u} 正文入链只有 ${c} 个`);
  add('内链体系：每个页面有至少 2 个来自正文的入链', fails);
}

// ───────── 6 图片 alt 与尺寸、LOGO 与 Favicon ─────────
{
  const fails = [];
  for (const p of pages) {
    for (const m of p.html.matchAll(/<img\s[^>]*>/g)) {
      if (attr(m[0], 'alt') == null) fails.push(`${p.url} 图片缺少 alt：${attr(m[0], 'src')}`);
      if (!attr(m[0], 'width') || !attr(m[0], 'height')) fails.push(`${p.url} 图片缺少尺寸：${attr(m[0], 'src')}`);
    }
    if (!p.html.includes('/brand/lingdongyun-icon-96.webp')) fails.push(`${p.url} 页头没有品牌图标`);
    for (const k of ['rel="icon"', 'rel="apple-touch-icon"', 'rel="manifest"']) if (!p.html.includes(k)) fails.push(`${p.url} 缺少 ${k}`);
  }
  for (const f of ['favicon.ico', 'favicon-32x32.png', 'favicon-16x16.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'site.webmanifest', 'brand/lingdongyun-icon-96.webp', 'brand/lingdongyun-icon-512.png', 'brand/lingdongyun-brand-banner.webp', 'og/clash-lingdongyun-og-cover.jpg'])
    if (!fs.existsSync(path.join(DIST, f))) fails.push(`dist 缺少 ${f}`);
  add('LOGO、Favicon、Apple Touch Icon、OG 封面与图片 alt / 尺寸', fails);
}

// ───────── 7 注册与推广链接 ─────────
{
  const fails = [];
  let n = 0;
  for (const p of pages) {
    for (const m of p.html.matchAll(/<a\s[^>]*lingdongaff[^>]*>/g)) {
      n++;
      const href = decode(attr(m[0], 'href') || '');
      const rel = attr(m[0], 'rel') || '';
      if (href !== site.AFF_URL) fails.push(`${p.url} 推广链接被改动：${href}`);
      for (const k of ['sponsored', 'nofollow', 'noopener']) if (!rel.includes(k)) fails.push(`${p.url} 推广链接 rel 缺少 ${k}`);
    }
    if (p.url !== '/404.html' && !p.html.includes('lingdongaff')) fails.push(`${p.url} 没有注册入口`);
    // 只写域名的文字说明（隐私政策里的披露）不算；带路径或参数的裸地址才算
    const stray = p.html.replace(/<a\s[^>]*>/g, '').match(/lingdongaff\.com\/[^"'<\s]*/g);
    if (stray) fails.push(`${p.url} 在链接之外出现推广域名：${stray[0]}`);
  }
  if (!site.AFF_URL.includes('code=3j0CYGle')) fails.push('AFF_URL 缺少推广参数 code=3j0CYGle');
  add('注册与推广链接：参数完整、rel="sponsored nofollow noopener"', fails, `共 ${n} 处`);
}

// ───────── 8 套餐价格一致性 ─────────
{
  const ok = new Set();
  const put = (n) => ok.add(String(Math.round(n * 100) / 100));
  const factors = [1, 0.95, 0.9, 0.85, 0.8, 0.75];
  const months = [1, 3, 6, 12, 24, 36];
  for (const p of plans.PERIODIC_PLANS) {
    months.forEach((mo, i) => {
      const pay = p.monthly * mo * factors[i];
      const pm = p.monthly * factors[i];
      [pay, pm, pay * plans.COUPON.factor, pm * plans.COUPON.factor, pm / p.trafficGB, p.monthly * mo, p.monthly * mo - pay].forEach(put);
    });
    put(p.monthly * 12 * 0.85 - plans.SUB_THRESHOLD); // 年付实付比门槛高出多少
    put(p.monthly * 12 - p.monthly * 12 * 0.85 * plans.COUPON.factor);
    put(p.monthly * 12 * 0.85 - p.monthly * 12 * 0.85 * plans.COUPON.factor);
  }
  [99, 199, 499, 899, 680, plans.SUB_THRESHOLD, 99 / 12, 199 / 150, 499 / 400, 899 / 800].forEach(put);
  // 文章里的假设性算例（已人工核对算术）：40GB 只用拂风月付时的实际单价 20/40
  [20 / 40].forEach(put);
  const fails = [];
  let n = 0;
  for (const p of pages) {
    for (const m of p.text.matchAll(/[¥￥]\s?(\d+(?:\.\d+)?)/g)) {
      n++;
      if (!ok.has(String(Number(m[1])))) fails.push(`${p.url} 出现未在套餐数据中的金额 ¥${m[1]}：…${p.text.slice(Math.max(0, m.index - 24), m.index + 16)}…`);
    }
  }
  add('套餐价格一致性：页面上的每个金额都能由 plans.ts 推出', fails, `核对了 ${n} 处金额，允许值 ${ok.size} 个`);
}

// ───────── 9 订阅政策与表述检查 ─────────
{
  const fails = [];
  const review = [];
  for (const p of pages) {
    const sents = p.text.split(/(?<=[。！？!?；])/);
    for (const s of sents) {
      if (/(所有|全部|任何|任意)套餐/.test(s) && /订阅链接|Clash 订阅|第三方订阅/.test(s) && !/不是|不能|并非|不需要|吗|？|不带|没有|都自带的|不要|不得|≠|门槛|则要|需要申请|有条件/.test(s)) fails.push(`${p.url} 疑似承诺所有套餐可得订阅：${s.trim().slice(0, 80)}`);
      // “官网”只能指灵动云品牌，不能用在 Clash 系开源项目上
      if (/(Clash\s?(Verge Rev|Meta|Party|Nyanpasu|for Windows)?|ClashX Meta|Mihomo|mihomo|FlClash)\s?的?官网/.test(s)) fails.push(`${p.url} 把“官网”用在了开源项目上：${s.trim().slice(0, 60)}`);
      if (/第三方指南站|非官方|个人站长|不是灵动云官方网站|第三方测评站/.test(s)) fails.push(`${p.url} 残留第三方站点表述：${s.trim().slice(0, 60)}`);
      if (/(第一|最佳|最好|最快|最稳定|最强|顶级|首选机场|100%|永久免费|零丢包)/.test(s) && !/第一(次|步|件|个|下|篇|类|时间|屏|节|张|行|样|条|天|眼|种|遍|部分|层|，|、|批|列|项|段)|不使用|不做|不是|无法证明|没有|“第一”|不写/.test(s)) fails.push(`${p.url} 疑似无法证明的说法：${s.trim().slice(0, 70)}`);
      // “自己实测一周用量”这类给读者的建议不算；本站/站长声称做过测试才算
      if (/((本站|我们|站长|笔者)[^。]{0,12}(实测|亲测)|测速结果|评分\s?\d|好评率)/.test(s) && !/没有|不|未|主站|实测记录/.test(s)) fails.push(`${p.url} 疑似虚构测试/评价：${s.trim().slice(0, 70)}`);
      if (/Clash Verge Rev[^。]{0,12}iOS\s?版/.test(s) && !/没有|不存在|不是|虚构|自称|吗|？/.test(s)) fails.push(`${p.url} 疑似声称存在 iOS 版 Clash Verge Rev：${s.trim().slice(0, 70)}`);
      if (/(灵动云|本站)(自主)?(开发|研发|出品)的?\s?(Clash|FlClash|Mihomo|mihomo)/.test(s) && !/不是|并非|没有/.test(s)) fails.push(`${p.url} 疑似把第三方软件写成自研：${s.trim().slice(0, 70)}`);
      if (/官方(合作|授权|认证)/.test(s) && !/不是|没有|并非|不/.test(s)) review.push(`${p.url}：${s.trim().slice(0, 70)}`);
    }
    if (/aggregateRating|"ratingValue"|"reviewCount"|"Review"/.test(p.html)) fails.push(`${p.url} 结构化数据里出现评分/评价`);
    if (/token=[A-Za-z0-9]{12,}/.test(p.html)) fails.push(`${p.url} 疑似出现真实订阅 Token`);
  }
  fails.push(...review.map((r) => '需人工复核（合作/授权/认证）：' + r));
  if (plans.SUB_THRESHOLD !== 200) fails.push('订阅门槛不是 ¥200');
  for (const u of ['/', '/subscription/', '/pricing/']) if (!/年付/.test(byUrl.get(u).text) || !/客服确认|由客服|客服核对/.test(byUrl.get(u).text)) fails.push(`${u} 缺少“年付 + 客服确认”的政策表述`);
  // 站点身份：全站统一显示 site.ts 里的身份标识；每页都声明与 Clash 系开源项目没有合作或认证关系
  for (const p of pages) {
    const all = strip(p.html);
    if (!all.includes(site.SITE.identityLabel)) fails.push(`${p.url} 缺少站点身份标识“${site.SITE.identityLabel}”`);
    if (!/没有合作或认证关系/.test(all)) fails.push(`${p.url} 缺少“与 Clash 系开源项目没有合作或认证关系”的声明`);
  }
  if (byUrl.get('/').title !== 'Clash灵动云官网 - Clash机场订阅、Clash机场推荐与客户端服务') fails.push(`首页 Title 与指定不一致：${byUrl.get('/').title}`);
  if (byUrl.get('/').h1[0] !== '2026-2027 Clash机场订阅 · 灵动云Clash网络服务中心') fails.push(`首页 H1 与指定不一致：${byUrl.get('/').h1[0]}`);
  add('订阅政策与站点身份：无全套餐承诺、“官网”只指灵动云、不冒称 Clash 项目官方、无虚构测评与评分', fails);
}

// ───────── 10 结构化数据 ─────────
{
  const fails = [];
  const types = {};
  for (const p of pages) {
    const blocks = [...p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if (!blocks.length) fails.push(`${p.url} 没有 JSON-LD`);
    for (const b of blocks) {
      let data;
      try { data = JSON.parse(b[1]); } catch { fails.push(`${p.url} JSON-LD 解析失败`); continue; }
      const graph = data['@graph'] || [data];
      for (const g of graph) types[g['@type']] = (types[g['@type']] || 0) + 1;
      const has = (t) => graph.some((g) => g['@type'] === t);
      if (!has('Organization') || !has('WebSite')) fails.push(`${p.url} 缺少 Organization / WebSite`);
      if (p.url !== '/' && p.url !== '/404.html' && !has('BreadcrumbList')) fails.push(`${p.url} 缺少 BreadcrumbList`);
      const bc = graph.find((g) => g['@type'] === 'BreadcrumbList');
      if (bc) {
        const last = bc.itemListElement.at(-1);
        if (last.item !== ORIGIN + p.url) fails.push(`${p.url} 面包屑末项不是当前页：${last.item}`);
        for (const it of bc.itemListElement) if (!distHas(it.item.replace(ORIGIN, ''))) fails.push(`${p.url} 面包屑指向不存在的页面 ${it.item}`);
      }
      if (/^\/articles\/[^/]+\/$/.test(p.url)) {
        const a = graph.find((g) => g['@type'] === 'Article');
        if (!a) fails.push(`${p.url} 缺少 Article`);
        else {
          if (a.headline !== p.h1[0]) fails.push(`${p.url} Article.headline 与 H1 不一致`);
          if (!a.datePublished || !a.dateModified) fails.push(`${p.url} Article 缺少日期`);
        }
      }
      if (p.url === '/faq/') {
        const f = graph.find((g) => g['@type'] === 'FAQPage');
        const visible = [...p.html.matchAll(/<details class="qa"[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="qa__a">([\s\S]*?)<\/div>\s*<\/details>/g)].map((m) => ({ q: strip(m[1]), a: strip(m[2]) }));
        if (!f) fails.push('/faq/ 缺少 FAQPage');
        else {
          if (f.mainEntity.length !== visible.length) fails.push(`FAQPage 条数 ${f.mainEntity.length} 与可见问答 ${visible.length} 不一致`);
          if (visible.length < 35) fails.push(`可见问答只有 ${visible.length} 条，少于 35`);
          f.mainEntity.forEach((q, i) => {
            if (!visible[i] || q.name !== visible[i].q) fails.push(`FAQ 第 ${i + 1} 条问题与可见内容不一致`);
            else if (q.acceptedAnswer.text.replace(/\s/g, '') !== visible[i].a.replace(/\s/g, '')) fails.push(`FAQ 第 ${i + 1} 条答案与可见内容不一致`);
          });
        }
      } else if (graph.some((g) => g['@type'] === 'FAQPage')) fails.push(`${p.url} 不应输出 FAQPage`);
    }
  }
  if (faq.FAQ.length !== 8) fails.push(`FAQ 分类应为 8 个，实际 ${faq.FAQ.length}`);
  add('结构化数据：Organization、WebSite、BreadcrumbList、Article、FAQPage 与可见内容一致', fails, Object.entries(types).map(([k, v]) => `${k}×${v}`).join('，'));
}

// ───────── 11 Sitemap 与 Robots ─────────
{
  const fails = [];
  const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const l of locs) {
    if (!l.startsWith(ORIGIN + '/')) fails.push(`sitemap 域名错误：${l}`);
    else if (!distHas(l.replace(ORIGIN, ''))) fails.push(`sitemap 中的 URL 不存在：${l}`);
  }
  const set = new Set(locs);
  for (const p of indexable) if (!set.has(ORIGIN + p.url)) fails.push(`可收录页面不在 sitemap 中：${p.url}`);
  for (const l of locs) { const p = byUrl.get(l.replace(ORIGIN, '')); if (p && p.robots.includes('noindex')) fails.push(`sitemap 包含 noindex 页面：${l}`); }
  if (new Set(locs).size !== locs.length) fails.push('sitemap 有重复 URL');
  if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sm)) fails.push('sitemap 缺少 lastmod');
  const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
  if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) fails.push('robots.txt 缺少正确的 Sitemap 行');
  if (/^Disallow:\s*\/\s*$/m.test(robots)) fails.push('robots.txt 禁止了全站抓取');
  const key = files.map((f) => path.basename(f)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!key) fails.push('dist 缺少 IndexNow 密钥文件');
  else if (fs.readFileSync(path.join(DIST, key), 'utf8').trim() !== key.replace('.txt', '')) fails.push('IndexNow 密钥文件内容与文件名不一致');
  if (!fs.existsSync(path.join(DIST, '_headers'))) fails.push('dist 缺少 _headers');
  add('Sitemap、Canonical 域名、Robots、IndexNow 密钥', fails, `sitemap ${locs.length} 个 URL`);
}

// ───────── 12 正文可抓取性（不依赖 JS）与更新时间 ─────────
{
  const fails = [];
  for (const p of indexable) {
    const n = cjk(p.text);
    if (n < 350) fails.push(`${p.url} 正文只有 ${n} 个汉字，内容偏薄`);
    if (!/<time datetime="\d{4}-\d{2}-\d{2}"/.test(p.html) && p.url !== '/') fails.push(`${p.url} 没有可见的更新时间`);
    if (/<script[^>]+src="https?:\/\//.test(p.html)) fails.push(`${p.url} 加载了第三方脚本`);
    if (/TODO|Lorem|占位符|待补充/.test(p.text)) fails.push(`${p.url} 含占位内容`);
    // 只看行内 style 属性（样式表已内联进页面，需先去掉 <style> 块）
    if (/style="[^"]*display:\s*none[^"]*"[^>]*>[^<]{80,}/.test(p.html.replace(/<style\b[\s\S]*?<\/style>/g, ''))) fails.push(`${p.url} 疑似隐藏文字`);
    if (/font-size:\s*0[;"]|text-indent:\s*-\d{3,}/.test(p.html)) fails.push(`${p.url} 疑似隐藏文字（字号为 0 或负缩进）`);
  }
  add('内容：正文直接输出为 HTML、无占位页、有更新时间、无第三方脚本', fails);
}

// ───────── 13 文章篇幅 ─────────
const articleStats = [];
{
  const fails = [];
  for (const p of pages.filter((x) => /^\/articles\/[^/]+\/$/.test(x.url))) {
    const n = cjk(p.proseText);
    articleStats.push({ url: p.url, h1: p.h1[0], cjk: n });
    if (n < 1000) fails.push(`${p.url} 正文 ${n} 字，少于 1000`);
    if (n > 2100) fails.push(`${p.url} 正文 ${n} 字，明显超出 1800 的建议上限`);
  }
  add('文章：15 篇，正文篇幅在建议范围内', fails, articleStats.map((a) => a.cjk).join(' / '));
}

// ───────── 14 重复内容（正文 5 字切片 Jaccard 相似度） ─────────
let maxSim = { v: 0, a: '', b: '' };
{
  const fails = [];
  const sh = indexable.map((p) => {
    const t = p.proseText.replace(/[^一-鿿A-Za-z0-9]/g, '');
    const s = new Set();
    for (let i = 0; i + 5 <= t.length; i++) s.add(t.slice(i, i + 5));
    return { url: p.url, s };
  });
  for (let i = 0; i < sh.length; i++)
    for (let j = i + 1; j < sh.length; j++) {
      let inter = 0;
      for (const x of sh[i].s) if (sh[j].s.has(x)) inter++;
      const v = inter / (sh[i].s.size + sh[j].s.size - inter || 1);
      if (v > maxSim.v) maxSim = { v, a: sh[i].url, b: sh[j].url };
      if (v > 0.3) fails.push(`${sh[i].url} 与 ${sh[j].url} 正文相似度 ${(v * 100).toFixed(1)}%`);
    }
  add('重复内容：任意两页正文相似度不超过 30%', fails, `最高 ${(maxSim.v * 100).toFixed(1)}%（${maxSim.a} 与 ${maxSim.b}）`);
}

// ───────── 15 客户端来源 ─────────
{
  const fails = [];
  for (const c of clients.CLIENTS) {
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(c.repo)) fails.push(`${c.name} 仓库地址格式异常：${c.repo}`);
    if (c.releases !== c.repo + '/releases') fails.push(`${c.name} 发行页不是其仓库的 /releases`);
    if (!byUrl.get('/download/').html.includes(c.releases)) fails.push(`/download/ 缺少 ${c.name} 的发行页链接`);
    if (!byUrl.get('/clients/').html.includes(c.repo)) fails.push(`/clients/ 缺少 ${c.name} 的仓库链接`);
  }
  if (clients.clientByKey('clash-verge-rev').os.includes('ios') || clients.clientByKey('clash-verge-rev').os.includes('android')) fails.push('Clash Verge Rev 被标成支持移动端');
  const allowedHosts = new Set(['github.com', 'www.clashverge.dev', 'concord-net.github.io', 'clashparty.org', 'nyanpasu.org', 'wiki.metacubex.one', 'lingdongyungw.com', 'varnexa.lingdongaff.com', 'www.gnu.org']);
  for (const u of external.keys()) if (!allowedHosts.has(new URL(u).host)) fails.push(`出现未登记的站外域名：${u}`);
  add('软件官方下载链接：全部指向已核对的项目仓库与发行页', fails, `站外链接 ${external.size} 个不同地址`);
}

// ───────── 16 页面体积（性能代理指标） ─────────
const sizes = [];
{
  const fails = [];
  const kb = (n) => Math.round(n / 102.4) / 10;
  for (const p of pages) {
    const bytes = fs.statSync(p.file).size;
    sizes.push({ url: p.url, htmlKB: kb(bytes) });
    if (bytes > 180 * 1024) fails.push(`${p.url} HTML ${kb(bytes)} KB，偏大`);
  }
  const assets = files.filter((f) => /\.(css|js)$/.test(f)).map((f) => ({ f: path.relative(DIST, f), kb: kb(fs.statSync(f).size) }));
  const imgs = files.filter((f) => /\.(png|jpg|webp|ico)$/.test(f));
  for (const f of imgs) if (fs.statSync(f).size > 200 * 1024) fails.push(`图片超过 200 KB：${path.relative(DIST, f)}`);
  for (const p of pages) if (/<video|autoplay/.test(p.html)) fails.push(`${p.url} 含视频或自动播放`);
  const home = sizes.find((s) => s.url === '/');
  add('性能代理指标：HTML 体积、无背景视频、图片不超过 200 KB', fails, `首页 HTML ${home.htmlKB} KB；CSS/JS 文件 ${assets.map((a) => `${a.f} ${a.kb}KB`).join('，') || '全部内联'}`);
}

// ───────── 17 站外链接状态码（可选） ─────────
const linkStatus = [];
if (EXTERNAL) {
  const fails = [];
  for (const u of external.keys()) {
    if (u.includes('lingdongaff.com')) { linkStatus.push({ url: u, status: '跳过（推广链接不做自动请求）' }); continue; }
    try {
      const r = await fetch(u, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 link-check' }, signal: AbortSignal.timeout(25000) });
      linkStatus.push({ url: u, status: r.status });
      if (r.status >= 400) fails.push(`${u} 返回 ${r.status}`);
    } catch (e) {
      linkStatus.push({ url: u, status: '请求失败：' + e.message });
      fails.push(`${u} 请求失败：${e.message}`);
    }
  }
  add('站外链接状态码', fails, `请求了 ${linkStatus.length} 个地址`);
}

// ───────── 输出 ─────────
let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.info ? `  [${r.info}]` : ''}`);
  if (!r.ok) { failed++; for (const f of r.fails.slice(0, 40)) console.log('      - ' + f); if (r.fails.length > 40) console.log(`      … 另有 ${r.fails.length - 40} 条`); }
}
console.log(`\n${results.length - failed}/${results.length} 项通过`);
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'reports', 'audit-report.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      summary: { total: results.length, passed: results.length - failed },
      results,
      pages: pages.map((p) => ({ url: p.url, title: p.title, h1: p.h1[0], descLength: p.desc.length, cjk: cjk(p.text), indexable: !p.robots.includes('noindex') })),
      articleStats,
      maxSimilarity: maxSim,
      sizes,
      externalLinks: [...external].map(([url, v]) => ({ url, rel: v.rel, pages: [...v.pages].length })),
      linkStatus,
    },
    null,
    2
  )
);
process.exit(failed ? 1 : 0);
