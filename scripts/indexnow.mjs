// IndexNow 提交脚本：把 sitemap 中的全部 URL 提交给 IndexNow（Bing 等搜索引擎共用）。
// 只在站点已经部署、密钥文件可以通过 https://clash.lingdongyungw.com/<key>.txt 访问之后运行：
//   npm run build && npm run indexnow            # 正式提交
//   npm run indexnow -- --dry                    # 只打印将要提交的内容，不发送
// 可以追加具体 URL，只提交这些：npm run indexnow -- https://clash.lingdongyungw.com/pricing/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'clash.lingdongyungw.com';
const ORIGIN = `https://${HOST}`;
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const manual = args.filter((a) => a.startsWith('http'));

// 密钥：public 目录下文件名与内容相同的 32 位十六进制 .txt
const keyFile = fs.readdirSync(path.join(ROOT, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('public/ 下没有找到 IndexNow 密钥文件');
const key = keyFile.replace('.txt', '');
if (fs.readFileSync(path.join(ROOT, 'public', keyFile), 'utf8').trim() !== key) throw new Error('密钥文件内容与文件名不一致');

let urlList = manual;
if (!urlList.length) {
  const sm = path.join(ROOT, 'dist', 'sitemap.xml');
  if (!fs.existsSync(sm)) throw new Error('没有找到 dist/sitemap.xml，请先运行 npm run build');
  urlList = [...fs.readFileSync(sm, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
const bad = urlList.filter((u) => !u.startsWith(ORIGIN + '/'));
if (bad.length) throw new Error('存在不属于本站域名的 URL：' + bad.join(', '));

const body = { host: HOST, key, keyLocation: `${ORIGIN}/${keyFile}`, urlList };
console.log(`准备提交 ${urlList.length} 个 URL，keyLocation=${body.keyLocation}`);
if (dry) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}

// 提交前先确认线上密钥文件可访问，避免在未部署时发出无效提交
const probe = await fetch(body.keyLocation).catch(() => null);
if (!probe || !probe.ok || (await probe.text()).trim() !== key) {
  throw new Error('线上密钥文件不可访问或内容不符：站点可能还没有部署到 ' + ORIGIN);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
console.log('IndexNow 响应：', res.status, res.statusText);
if (!res.ok && res.status !== 202) process.exit(1);
