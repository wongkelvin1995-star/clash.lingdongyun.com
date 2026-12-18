// 全站统一配置：站点身份、推广链接、导航、品牌资料。
// 所有注册 / 前往服务平台的按钮只从这里读取链接，不在页面里硬编码。

export const SITE = {
  /** 站点名称（Website Name） */
  name: 'Clash灵动云',
  fullName: 'Clash灵动云 · 灵动云 Clash 订阅与客户端指南',
  enName: 'LINGDONGYUN CLASH',
  url: 'https://clash.lingdongyungw.com',
  locale: 'zh-CN',
  /** 品牌视觉宣传标题 */
  slogan: '让每一次连接更灵动，探索Clash订阅新体验。',
  /**
   * 站点运营性质：灵动云旗下 Clash 订阅服务专题官网。
   * 依据：站长于 2026-12-18 确认持有灵动云品牌授权（授权文件没有放进本项目，如需留档请自行保存）。
   * 注意两点：
   * 1) “官网”只针对灵动云品牌。本站不是 Clash、Clash Verge Rev、Mihomo 等开源项目的官方站点，
   *    文案里不得出现与这些项目“合作 / 授权 / 认证”的说法。
   * 2) 主域名 lingdongyungw.com 的“本站说明”页此前写的是“第三方测评站，不是灵动云官方网站”，
   *    与这里不一致，需要在主域名项目里另行处理（本项目不改动其他站点）。
   */
  identity: 'official' as const,
  identityLabel: '灵动云 Clash 专题官网',
  operator: '灵动云',
  /** 价格与品牌资料核对日期（来源：主域名已核对的公开资料） */
  factsCheckedAt: '2026-12-09',
  /** 客户端项目仓库与发行版核对日期 */
  clientsCheckedAt: '2026-12-18',
  publishedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  ogImage: '/og/clash-lingdongyun-og-cover.jpg',
  themeColor: '#0D0820',
} as const;

/** 注册及推广链接：保留完整推广参数，不得删改。 */
export const AFF_URL = 'https://varnexa.lingdongaff.com/#/?code=3j0CYGle';
/** 推广链接统一 rel：声明商业关系，不传递权重。 */
export const AFF_REL = 'sponsored nofollow noopener';

/**
 * lingdongyungw.com 站点体系（三个站点职责不同，互相公开关联）：
 * - 主域名：灵动云品牌综合信息、完整价格表、实测记录
 * - VPN 子域名：VPN 服务、VPN 基础知识与使用场景
 * - Clash 子域名（本站）：Clash 订阅、Clash 客户端生态、机场选购知识
 */
export const FAMILY = {
  main: { name: '灵动云主站', url: 'https://lingdongyungw.com', role: '灵动云品牌综合信息、完整价格表与实测记录' },
  vpn: { name: 'VPN灵动云', url: 'https://vpn.lingdongyungw.com', role: 'VPN 服务、VPN 基础知识与使用场景' },
  clash: { name: 'Clash灵动云（本站）', url: 'https://clash.lingdongyungw.com', role: 'Clash 订阅、Clash 客户端生态与机场选购知识' },
} as const;

/** 主域名上的权威页面：完整六档周期价格表、实测记录等只在主域名维护，本站不重复。 */
export const MAIN = {
  home: `${FAMILY.main.url}/`,
  pricing: `${FAMILY.main.url}/pricing`,
  records: `${FAMILY.main.url}/records`,
  nodes: `${FAMILY.main.url}/nodes`,
  refund: `${FAMILY.main.url}/refund`,
  about: `${FAMILY.main.url}/about`,
} as const;

/** 灵动云品牌资料（来源：主域名已核对的品牌公开资料，核对于 factsCheckedAt）。 */
export const BRAND = {
  name: '灵动云',
  enName: 'LingDongYun',
  founded: '2026 年 7 月',
  nodeTotal: 60,
  regions: [
    { key: 'hk', name: '香港', nodes: 20 },
    { key: 'sg', name: '新加坡', nodes: 10 },
    { key: 'tw', name: '台湾', nodes: 10 },
    { key: 'jp', name: '日本', nodes: 10 },
    { key: 'us', name: '美国', nodes: 10 },
  ],
  multiplier: '全部节点 1 倍计费',
  lines: { periodic: 'IEPL 专线 + BGP 调度', chuanyun: 'IPLC 专线' },
  officialClient: {
    platforms: ['Windows', 'macOS', 'Android'],
    ios: 'iOS 使用 Nextin，获取方式需联系灵动云客服',
    source: '灵动云用户中心',
  },
  payments: ['支付宝', 'USDT'],
  paymentNote: '微信支付需咨询灵动云客服',
  trial: '没有免费试用',
  support: [
    { channel: '在线客服', where: '登录灵动云用户中心后页面内的在线客服窗口', use: '购买咨询、订阅申请、简单故障' },
    { channel: '工单', where: '灵动云用户中心的工单页面', use: '需要核对订单的问题、退款申请' },
  ],
  thirdPartySub: {
    rule: '年付订单，且该订单实际付款金额达到 ¥200，可向灵动云客服申请第三方订阅链接',
    threshold: 200,
    confirm: '最终资格由灵动云客服根据订单确认',
  },
} as const;

export interface NavItem {
  href: string;
  label: string;
}

export const NAV: NavItem[] = [
  { href: '/clash/', label: 'Clash 是什么' },
  { href: '/subscription/', label: '订阅服务' },
  { href: '/clients/', label: '客户端' },
  { href: '/pricing/', label: '套餐' },
  { href: '/guides/subscription/', label: '教程' },
  { href: '/articles/', label: '文章' },
  { href: '/faq/', label: 'FAQ' },
];

export const FOOTER_GROUPS: { title: string; links: NavItem[] }[] = [
  {
    title: 'Clash 知识',
    links: [
      { href: '/clash/', label: 'Clash 是什么' },
      { href: '/airport-guide/', label: 'Clash 机场选购指南' },
      { href: '/subscription/', label: 'Clash 机场订阅与申请条件' },
      { href: '/nodes/', label: 'Clash 节点、延迟与流量' },
      { href: '/pricing/', label: '套餐与订阅资格中心' },
    ],
  },
  {
    title: '客户端生态',
    links: [
      { href: '/clients/', label: 'Clash 客户端生态阵容' },
      { href: '/clients/clash-verge-rev/', label: 'Clash Verge Rev' },
      { href: '/clients/clash-meta/', label: 'Clash Meta 系客户端' },
      { href: '/clients/mihomo/', label: 'Mihomo 内核' },
      { href: '/download/', label: '客户端官方下载入口' },
    ],
  },
  {
    title: '配置教程',
    links: [
      { href: '/guides/subscription/', label: '订阅导入与安全' },
      { href: '/guides/windows/', label: 'Windows 教程' },
      { href: '/guides/macos/', label: 'macOS 教程' },
      { href: '/guides/android/', label: 'Android 教程' },
      { href: '/guides/linux/', label: 'Linux 教程' },
    ],
  },
  {
    title: '资讯与说明',
    links: [
      { href: '/articles/', label: 'Clash 原创文章' },
      { href: '/faq/', label: '常见问题' },
      { href: '/announcements/', label: '政策与更新记录' },
      { href: '/feedback/', label: '用户反馈说明' },
      { href: '/about/', label: '关于本站' },
    ],
  },
];

export const DISCLOSURE_SHORT =
  '本站是灵动云旗下的 Clash 订阅服务专题官网。Clash、Clash Verge Rev、Mihomo 等是独立的开源项目，本站不是它们的官方站点。注册与选购按钮带有推广参数，价格不受影响；账号、订单与售后在灵动云用户中心办理。';

export const LEGAL_NOTE = '不同国家和地区对跨境网络服务有不同规定，请了解并遵守你所在地的法律法规。';

/** 把站内路径转成绝对地址（用于 canonical、结构化数据、sitemap） */
export function abs(path: string): string {
  return SITE.url + (path.startsWith('/') ? path : '/' + path);
}
