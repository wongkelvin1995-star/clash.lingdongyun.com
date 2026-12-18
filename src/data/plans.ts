// 套餐资料统一配置。
// 来源：主域名 lingdongyungw.com/pricing 已核对的灵动云公开套餐资料（核对于 2026-12-09）。
// 实付金额以灵动云结算页为准；这里不写任何未经核对的价格、优惠或卖点。
// 页面上的所有价格都由这里计算得出，scripts/audit.mjs 会按同一组数据反向核对构建产物。

export interface Cycle {
  key: 'm1' | 'm3' | 'm6' | 'm12';
  label: string;
  months: number;
  /** 周期折扣系数（相对月付原价） */
  factor: number;
  discountLabel: string;
}

/** 本站套餐中心展示的四个周期。两年付（8 折）、三年付（75 折）见主域名完整价格表。 */
export const CYCLES: Cycle[] = [
  { key: 'm1', label: '月付', months: 1, factor: 1, discountLabel: '原价' },
  { key: 'm3', label: '季付', months: 3, factor: 0.95, discountLabel: '95 折' },
  { key: 'm6', label: '半年付', months: 6, factor: 0.9, discountLabel: '9 折' },
  { key: 'm12', label: '年付', months: 12, factor: 0.85, discountLabel: '85 折' },
];

export interface PeriodicPlan {
  key: string;
  name: string;
  /** 月付原价（元） */
  monthly: number;
  /** 每月流量（GB） */
  trafficGB: number;
  line: string;
  multiplier: string;
  devices: string;
  fit: string;
}

export const PERIODIC_PLANS: PeriodicPlan[] = [
  { key: 'fufeng', name: '拂风', monthly: 20, trafficGB: 100, line: 'IEPL + BGP', multiplier: '1x', devices: '不限同时在线台数', fit: '日常浏览、少量视频' },
  { key: 'yulang', name: '驭浪', monthly: 50, trafficGB: 300, line: 'IEPL + BGP', multiplier: '1x', devices: '不限同时在线台数', fit: '经常观看高清视频' },
  { key: 'poxiao', name: '破晓', monthly: 100, trafficGB: 700, line: 'IEPL + BGP', multiplier: '1x', devices: '不限同时在线台数', fit: '多人共用或大文件传输' },
  { key: 'lingxiao', name: '凌霄', monthly: 180, trafficGB: 1500, line: 'IEPL + BGP', multiplier: '1x', devices: '不限同时在线台数', fit: '高用量、团队使用' },
];

export type Eligibility = 'yes' | 'no' | 'ask';

export interface OtherPlan {
  key: string;
  name: string;
  traffic: string;
  price: string;
  note: string;
  /** 第三方订阅申请资格 */
  sub: Eligibility;
  subNote: string;
}

export const OTHER_PLANS: OtherPlan[] = [
  { key: 'chuanyun', name: '穿云', traffic: '70 GB / 30 天', price: '¥99，一次付 12 个月', note: 'IPLC 专线，每 30 天刷新，仅有年付', sub: 'no', subNote: '年付 ¥99，未达到 ¥200 门槛' },
  { key: 'xianyun', name: '闲云', traffic: '150 GB', price: '¥199，一次性', note: '不限时流量包，流量不过期', sub: 'ask', subNote: '不是年付订单，资格需向客服确认' },
  { key: 'jingyun', name: '惊云', traffic: '400 GB', price: '¥499，一次性', note: '不限时流量包，流量不过期', sub: 'ask', subNote: '不是年付订单，资格需向客服确认' },
  { key: 'feiyun', name: '飞云', traffic: '800 GB', price: '¥899，一次性', note: '不限时流量包，流量不过期', sub: 'ask', subNote: '不是年付订单，资格需向客服确认' },
  { key: 'custom', name: '至尊私人定制', traffic: '500 GB / 月', price: '¥680，按月付', note: '独立带宽、专属公网 IP，约 2–3 个工作日交付', sub: 'ask', subNote: '按月付款，资格需向客服确认' },
];

/** 第三方订阅门槛：年付且该订单实付达到 ¥200 */
export const SUB_THRESHOLD = 200;
/** 优惠码（来源同上）：适用于四档周期套餐，8 折；是否叠加以结算页为准。 */
export const COUPON = { code: 'ld888', factor: 0.8 } as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** 某套餐在某周期下一次实际付款的金额（元） */
export function payOnce(plan: PeriodicPlan, cycle: Cycle): number {
  return r2(plan.monthly * cycle.months * cycle.factor);
}

/** 折算到每月的价格，仅用于比较，不能按此单独购买一个月 */
export function perMonth(plan: PeriodicPlan, cycle: Cycle): number {
  return r2(plan.monthly * cycle.factor);
}

/** 每 GB 折算价（元），仅用于比较 */
export function perGB(plan: PeriodicPlan, cycle: Cycle): number {
  return r2(perMonth(plan, cycle) / plan.trafficGB);
}

/**
 * 第三方订阅（Clash 订阅链接）申请资格判断。
 * 规则只有一条已核对的资料：年付订单且实付达到 ¥200 可申请，最终由客服确认。
 * 非年付周期不在这条规则内，统一标记为“不在申请条件内”。
 */
export function eligibility(plan: PeriodicPlan, cycle: Cycle): { state: Eligibility; text: string } {
  if (cycle.key !== 'm12') return { state: 'no', text: `${cycle.label}订单不在申请条件内` };
  const pay = payOnce(plan, cycle);
  return pay >= SUB_THRESHOLD
    ? { state: 'yes', text: `年付 ${yuan(pay)}，达到 ¥${SUB_THRESHOLD} 门槛，可向客服申请` }
    : { state: 'no', text: `年付 ${yuan(pay)}，未达到 ¥${SUB_THRESHOLD} 门槛` };
}

export function yuan(n: number): string {
  return '¥' + (Number.isInteger(n) ? String(n) : String(r2(n)));
}

export const PLAN_RULES: string[] = [
  '周期套餐流量每月重置，未用完不结转。',
  '月内流量用完可购买同档重置包，价格等于该套餐的月付价。',
  '全部节点按 1 倍流量计费。',
  '付款方式为支付宝、USDT；微信支付需咨询灵动云客服。',
  '没有免费试用；退款与升级补差价需向灵动云客服申请，条件以客服答复为准。',
];
