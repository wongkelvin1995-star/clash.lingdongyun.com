// 全站可收录的静态路由清单：sitemap 与审计脚本共用。
// 每新增一个页面，在这里登记一行，并写明它负责的主关键词（全站不重复）。
import { SITE } from './site';

export interface Route {
  path: string;
  /** 主关键词（关键词分工） */
  keyword: string;
  /** 次要关键词 */
  secondary?: string[];
  priority: number;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  lastmod?: string;
}

export const ROUTES: Route[] = [
  { path: '/', keyword: 'Clash灵动云', secondary: ['灵动云Clash', 'Clash机场订阅', '灵动云'], priority: 1.0, changefreq: 'weekly' },
  { path: '/clash/', keyword: 'Clash', secondary: ['Clash 知识百科', 'Clash 配置文件'], priority: 0.9, changefreq: 'monthly' },
  { path: '/subscription/', keyword: 'Clash订阅', secondary: ['Clash机场订阅', '灵动云订阅申请条件'], priority: 0.9, changefreq: 'weekly' },
  { path: '/airport-guide/', keyword: 'Clash机场', secondary: ['Clash机场选购'], priority: 0.9, changefreq: 'monthly' },
  { path: '/pricing/', keyword: '灵动云套餐价格', secondary: ['Clash机场价格', '灵动云年付'], priority: 0.9, changefreq: 'weekly' },
  { path: '/clients/', keyword: 'Clash客户端', secondary: ['FlClash', 'Clash Party', 'Clash Nyanpasu'], priority: 0.9, changefreq: 'weekly' },
  { path: '/download/', keyword: 'Clash下载', secondary: ['Clash 官方下载'], priority: 0.8, changefreq: 'weekly' },
  { path: '/clients/clash-verge-rev/', keyword: 'Clash Verge Rev 配置指南', secondary: ['Clash Verge Rev 下载'], priority: 0.8, changefreq: 'weekly' },
  { path: '/clients/clash-meta/', keyword: 'Clash Meta 客户端', secondary: ['Clash Meta for Android', 'ClashX Meta'], priority: 0.7, changefreq: 'monthly' },
  { path: '/clients/mihomo/', keyword: 'Mihomo', secondary: ['Mihomo 内核', 'MetaCubeXD'], priority: 0.8, changefreq: 'monthly' },
  { path: '/guides/subscription/', keyword: 'Clash订阅链接导入', secondary: ['Clash 配置教程'], priority: 0.8, changefreq: 'monthly' },
  { path: '/guides/windows/', keyword: 'Windows Clash 教程', priority: 0.7, changefreq: 'monthly' },
  { path: '/guides/macos/', keyword: 'macOS Clash 教程', priority: 0.7, changefreq: 'monthly' },
  { path: '/guides/android/', keyword: 'Android Clash 教程', priority: 0.7, changefreq: 'monthly' },
  { path: '/guides/linux/', keyword: 'Linux Clash 教程', priority: 0.7, changefreq: 'monthly' },
  { path: '/nodes/', keyword: '灵动云节点', secondary: ['Clash 延迟', '流量倍率'], priority: 0.7, changefreq: 'monthly' },
  { path: '/articles/', keyword: 'Clash 文章', priority: 0.7, changefreq: 'weekly' },
  { path: '/faq/', keyword: 'Clash 常见问题', priority: 0.8, changefreq: 'monthly' },
  { path: '/announcements/', keyword: '灵动云公告', secondary: ['灵动云政策更新'], priority: 0.5, changefreq: 'weekly' },
  { path: '/feedback/', keyword: '灵动云用户反馈', priority: 0.4, changefreq: 'monthly' },
  { path: '/about/', keyword: '关于 Clash灵动云', priority: 0.4, changefreq: 'yearly' },
  { path: '/privacy/', keyword: '隐私政策', priority: 0.2, changefreq: 'yearly' },
  { path: '/terms/', keyword: '使用条款', priority: 0.2, changefreq: 'yearly' },
].map((r) => ({ lastmod: SITE.updatedAt, ...r }) as Route);
