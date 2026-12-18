// 从品牌横幅原图提取左侧紫色星形图标，生成导航图标、Favicon、Apple Touch Icon、PWA 图标与 OG 封面。
// 用法：npm run assets
// 原图：brand-source/01_灵动云.webp（799×400）。图标只做裁切与圆角蒙版，不改变形态与配色。
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'brand-source', '01_灵动云.webp');
const PUB = path.join(ROOT, 'public');
fs.mkdirSync(path.join(PUB, 'brand'), { recursive: true });
fs.mkdirSync(path.join(PUB, 'og'), { recursive: true });

// 图标在原图中的位置（含白色描边的圆角方形）与圆角蒙版
const ICON = { left: 82, top: 66, width: 204, height: 204 };
const MASK = { x: 2, y: 6, w: 200, h: 192, r: 40 };
const BASE = 816; // 先放大 4 倍再做蒙版，边缘更干净
const k = BASE / ICON.width;

async function iconMaster() {
  const up = await sharp(SRC).extract(ICON).resize(BASE, BASE, { kernel: 'lanczos3' }).png().toBuffer();
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BASE}" height="${BASE}"><rect x="${MASK.x * k}" y="${MASK.y * k}" width="${MASK.w * k}" height="${MASK.h * k}" rx="${MASK.r * k}" fill="#fff"/></svg>`
  );
  const masked = await sharp(up).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const trimmed = await sharp(masked).trim().toBuffer();
  const m = await sharp(trimmed).metadata();
  const side = Math.max(m.width, m.height);
  return sharp(trimmed)
    .extend({
      top: Math.floor((side - m.height) / 2),
      bottom: Math.ceil((side - m.height) / 2),
      left: Math.floor((side - m.width) / 2),
      right: Math.ceil((side - m.width) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

// ICO 容器：直接内嵌 PNG
function ico(pngs) {
  const head = Buffer.alloc(6);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, buf }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(buf.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += buf.length;
    return e;
  });
  return Buffer.concat([head, ...entries, ...pngs.map((p) => p.buf)]);
}

const master = await iconMaster();
const sized = (n) => sharp(master).resize(n, n, { kernel: 'lanczos3' });
const out = [];
const save = async (pipeline, file) => {
  await pipeline.toFile(path.join(PUB, file));
  out.push(file);
};

// 导航 / 页脚 / 品牌展示用图标
await save(sized(96).webp({ quality: 92 }), 'brand/lingdongyun-icon-96.webp');
await save(sized(192).webp({ quality: 92 }), 'brand/lingdongyun-icon-192.webp');
await save(sized(512).png({ compressionLevel: 9, palette: true, quality: 90 }), 'brand/lingdongyun-icon-512.png');

// Favicon
const fav = [];
for (const n of [16, 32, 48]) fav.push({ size: n, buf: await sized(n).png().toBuffer() });
fs.writeFileSync(path.join(PUB, 'favicon.ico'), ico(fav));
out.push('favicon.ico');
await save(sized(32).png(), 'favicon-32x32.png');
await save(sized(16).png(), 'favicon-16x16.png');

// Apple Touch Icon 与 PWA 图标：不透明深空紫底（iOS 会把透明底填黑），外圈留安全边距
const padded = async (n, pad) => {
  const inner = Math.round(n * (1 - pad * 2));
  const icon = await sized(inner).png().toBuffer();
  return sharp({ create: { width: n, height: n, channels: 4, background: '#0D0820' } }).composite([{ input: icon, gravity: 'centre' }]);
};
await save((await padded(180, 0.07)).png({ compressionLevel: 9 }), 'apple-touch-icon.png');
await save((await padded(192, 0.07)).png({ compressionLevel: 9 }), 'icon-192.png');
await save((await padded(512, 0.07)).png({ compressionLevel: 9, palette: true, quality: 90 }), 'icon-512.png');
await save((await padded(512, 0.16)).png({ compressionLevel: 9, palette: true, quality: 90 }), 'icon-maskable-512.png');

// 完整横幅：品牌介绍区域使用
await save(sharp(SRC).webp({ quality: 88 }), 'brand/lingdongyun-brand-banner.webp');
await save(sharp(SRC).resize(480).webp({ quality: 84 }), 'brand/lingdongyun-brand-banner-480.webp');

// Open Graph 封面 1200×630：深空紫底 + 原横幅 + 站点名称
const W = 1200, H = 630;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs>
<radialGradient id="g" cx="50%" cy="36%" r="78%"><stop offset="0" stop-color="#3B1A78"/><stop offset=".55" stop-color="#241044"/><stop offset="1" stop-color="#0D0820"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
</svg>`);
const banner = await sharp(SRC).resize(940, 470, { kernel: 'lanczos3' }).png().toBuffer();
const round = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="940" height="470"><rect width="940" height="470" rx="28" fill="#fff"/></svg>`);
const bannerRounded = await sharp(banner).composite([{ input: round, blend: 'dest-in' }]).png().toBuffer();
const caption = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<style>.t{font-family:"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif;fill:#FAF8FF}</style>
<text x="600" y="566" text-anchor="middle" class="t" font-size="34" font-weight="700">Clash灵动云 · Clash 订阅与客户端服务</text>
<text x="600" y="604" text-anchor="middle" class="t" font-size="20" opacity=".8">灵动云 Clash 专题官网 · clash.lingdongyungw.com</text>
</svg>`);
await save(
  sharp(bg)
    .composite([
      { input: bannerRounded, left: 130, top: 30 },
      { input: caption, left: 0, top: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true }),
  'og/clash-lingdongyun-og-cover.jpg'
);

for (const f of out) {
  const st = fs.statSync(path.join(PUB, f));
  console.log(String(st.size).padStart(8), f);
}
