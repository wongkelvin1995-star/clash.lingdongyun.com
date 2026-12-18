// 政策与更新记录。
// Clash 专题站的核对记录；与账户相关的通知以灵动云用户中心为准。
// 新增记录时写在最前面，只写实际发生、可以对上来源的事。

export interface LogEntry {
  date: string;
  type: '站点' | '政策核对' | '客户端核对';
  title: string;
  text: string;
  /** 资料来源说明 */
  source: string;
}

export const LOG: LogEntry[] = [
  {
    date: '2026-12-18',
    type: '站点',
    title: 'Clash灵动云上线',
    text: '首批发布 23 个专题页面与 15 篇文章，内容聚焦 Clash 订阅政策、Clash 客户端生态与机场选购知识。',
    source: '本站',
  },
  {
    date: '2026-12-18',
    type: '客户端核对',
    title: '核对 7 个 Clash 系项目的仓库与最新发行版',
    text: 'Clash Verge Rev v2.6.0、FlClash v0.9.6、Clash Meta for Android v2.11.38、mihomo v1.19.35、Clash Party v2.0.5、Clash Nyanpasu v2.0.1、ClashX Meta v1.4.48。FlClash 仓库地址已由 chen08209/FlClash 跳转到 concord-net/FlClash；Mihomo Party 仓库已更名为 clash-party；原版 Clash 仓库地址返回 404。',
    source: '各项目 GitHub 仓库与发行页（GitHub API）',
  },
  {
    date: '2026-12-09',
    type: '政策核对',
    title: '核对灵动云套餐价格与第三方订阅申请条件',
    text: '四档周期套餐月付 ¥20 / ¥50 / ¥100 / ¥180，季付 95 折、半年付 9 折、年付 85 折；第三方订阅链接的申请条件为“年付且该订单实付满 ¥200”，由客服确认资格。',
    source: '灵动云主站已核对的价格与政策资料',
  },
];
