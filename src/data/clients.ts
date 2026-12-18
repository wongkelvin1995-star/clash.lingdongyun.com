// Clash 客户端生态资料。
// 来源：各项目的 GitHub 仓库与发行页（GitHub API 核对于 2026-12-18）。
// 这些软件都是独立的第三方开源项目，不是灵动云开发的，也与本站没有任何合作或认证关系。
// 版本号只记录核对当天的最新发行版，后续以各项目发行页为准。

export type OS = 'windows' | 'macos' | 'linux' | 'android' | 'ios';

export const OS_LIST: { key: OS; label: string; device: string }[] = [
  { key: 'windows', label: 'Windows', device: '台式机 / 笔记本' },
  { key: 'macos', label: 'macOS', device: 'Mac（Intel 与 Apple 芯片）' },
  { key: 'linux', label: 'Linux', device: '桌面发行版 / 服务器' },
  { key: 'android', label: 'Android', device: '手机 / 平板 / 电视盒' },
  { key: 'ios', label: 'iOS', device: 'iPhone / iPad' },
];

export interface Client {
  key: string;
  name: string;
  /** 一句话定位 */
  tagline: string;
  kind: '图形客户端' | '内核' | '控制面板';
  os: OS[];
  devices: string;
  intro: string;
  /** 官方项目来源 */
  repo: string;
  repoLabel: string;
  /** 官方下载入口（发行页） */
  releases: string;
  homepage?: string;
  license?: string;
  tech: string;
  /** 核对当天的最新发行版 */
  latest: { tag: string; date: string };
  /** 发行页实际提供的安装包形式 */
  packages: string[];
  /** 与灵动云订阅的兼容情况 */
  compat: string;
  compatLevel: 'cited' | 'untested';
  /** 站内详情页 */
  detail?: string;
  /** 站内使用指南入口 */
  guides: { href: string; label: string }[];
  note?: string;
}

const CITED = '灵动云公开资料称订阅链接可导入；本站没有做逐版本测试。';
const UNTESTED = '同样使用 mihomo 内核，读取的是同一种 Clash 配置格式；灵动云资料中没有提到这款客户端，本站也没有测试，以你拿到订阅后的实际结果为准。';

export const CLIENTS: Client[] = [
  {
    key: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    tagline: '桌面端最常用的 mihomo 图形客户端',
    kind: '图形客户端',
    os: ['windows', 'macos', 'linux'],
    devices: '台式机、笔记本',
    intro: '基于 Tauri 的桌面图形客户端，内置 mihomo 内核，提供订阅管理、代理组切换、系统代理与 TUN 模式。只有桌面版本，没有 Android 和 iOS 版本。',
    repo: 'https://github.com/clash-verge-rev/clash-verge-rev',
    repoLabel: 'clash-verge-rev/clash-verge-rev',
    releases: 'https://github.com/clash-verge-rev/clash-verge-rev/releases',
    homepage: 'https://www.clashverge.dev/',
    license: 'GPL-3.0',
    tech: 'Tauri（Rust + TypeScript）',
    latest: { tag: 'v2.6.0', date: '2026-12-15' },
    packages: ['Windows：x64 / ARM64 安装程序（另有内置 WebView2 的版本）', 'macOS：Intel 与 Apple 芯片 dmg', 'Linux：deb / rpm（amd64、arm64、armhf）'],
    compat: CITED,
    compatLevel: 'cited',
    detail: '/clients/clash-verge-rev/',
    guides: [
      { href: '/guides/windows/', label: 'Windows 教程' },
      { href: '/guides/macos/', label: 'macOS 教程' },
      { href: '/guides/linux/', label: 'Linux 教程' },
    ],
  },
  {
    key: 'flclash',
    name: 'FlClash',
    tagline: '一套界面覆盖手机与电脑',
    kind: '图形客户端',
    os: ['android', 'windows', 'macos', 'linux'],
    devices: '手机、平板、台式机、笔记本',
    intro: '基于 Flutter 的多平台开源客户端，使用 ClashMeta（mihomo）内核，界面在 Android 与桌面系统上保持一致，没有广告。没有 iOS 版本。',
    repo: 'https://github.com/concord-net/FlClash',
    repoLabel: 'concord-net/FlClash',
    releases: 'https://github.com/concord-net/FlClash/releases',
    homepage: 'https://concord-net.github.io/FlClash/',
    license: 'GPL-3.0',
    tech: 'Flutter（Dart）',
    latest: { tag: 'v0.9.6', date: '2026-12-15' },
    packages: ['Android：apk（arm64、armv7、amd64）', 'Windows：安装程序与便携版（amd64、arm64）', 'macOS：dmg（Intel 与 Apple 芯片）', 'Linux：AppImage / deb / rpm（amd64、arm64）'],
    compat: CITED,
    compatLevel: 'cited',
    guides: [
      { href: '/guides/android/', label: 'Android 教程' },
      { href: '/guides/windows/', label: 'Windows 教程' },
    ],
    note: '仓库原地址为 chen08209/FlClash，核对时已跳转到 concord-net/FlClash。',
  },
  {
    key: 'cmfa',
    name: 'Clash Meta for Android',
    tagline: 'MetaCubeX 维护的 Android 客户端',
    kind: '图形客户端',
    os: ['android'],
    devices: '手机、平板、电视盒',
    intro: '由 mihomo 内核的维护组织 MetaCubeX 发布的 Android 客户端，常被简称为 CMFA。界面延续早期 Clash for Android 的结构，通过系统 VPN 服务接管流量。',
    repo: 'https://github.com/MetaCubeX/ClashMetaForAndroid',
    repoLabel: 'MetaCubeX/ClashMetaForAndroid',
    releases: 'https://github.com/MetaCubeX/ClashMetaForAndroid/releases',
    license: 'GPL-3.0',
    tech: 'Kotlin',
    latest: { tag: 'v2.11.38', date: '2026-12-12' },
    packages: ['Android：apk（arm64-v8a、armeabi-v7a、x86、x86_64、universal）'],
    compat: UNTESTED,
    compatLevel: 'untested',
    detail: '/clients/clash-meta/',
    guides: [{ href: '/guides/android/', label: 'Android 教程' }],
  },
  {
    key: 'clash-party',
    name: 'Clash Party',
    tagline: '原名 Mihomo Party 的桌面客户端',
    kind: '图形客户端',
    os: ['windows', 'macos', 'linux'],
    devices: '台式机、笔记本',
    intro: '基于 Electron 的 mihomo 图形客户端，原名 Mihomo Party，仓库已更名为 clash-party。发行页同时提供面向 Windows 7 与 macOS Catalina 的兼容构建。',
    repo: 'https://github.com/mihomo-party-org/clash-party',
    repoLabel: 'mihomo-party-org/clash-party',
    releases: 'https://github.com/mihomo-party-org/clash-party/releases',
    homepage: 'https://clashparty.org/',
    license: 'GPL-3.0',
    tech: 'Electron（TypeScript）',
    latest: { tag: 'v2.0.5', date: '2026-11-20' },
    packages: ['Windows：安装程序与便携版（x64、ia32、arm64，另有 Win7 构建）', 'macOS：pkg（Intel 与 Apple 芯片，另有 Catalina 构建）', 'Linux：deb / rpm / pkg.tar.zst / tar.gz'],
    compat: UNTESTED,
    compatLevel: 'untested',
    detail: '/clients/mihomo/',
    guides: [{ href: '/guides/windows/', label: 'Windows 教程' }],
  },
  {
    key: 'clash-nyanpasu',
    name: 'Clash Nyanpasu',
    tagline: '另一款 Tauri 桌面客户端',
    kind: '图形客户端',
    os: ['windows', 'macos', 'linux'],
    devices: '台式机、笔记本',
    intro: '开源的 Clash 桌面客户端，同样使用 Tauri 构建，提供安装版与便携版。适合想在 Clash Verge Rev 之外多一个选择的桌面用户。',
    repo: 'https://github.com/libnyanpasu/clash-nyanpasu',
    repoLabel: 'libnyanpasu/clash-nyanpasu',
    releases: 'https://github.com/libnyanpasu/clash-nyanpasu/releases',
    homepage: 'https://nyanpasu.org/',
    license: 'GPL-3.0',
    tech: 'Tauri（Rust）',
    latest: { tag: 'v2.0.1', date: '2026-10-31' },
    packages: ['Windows：安装程序与便携版（x64、arm64）', 'macOS：dmg（Intel 与 Apple 芯片）', 'Linux：AppImage / deb / rpm'],
    compat: UNTESTED,
    compatLevel: 'untested',
    guides: [{ href: '/guides/linux/', label: 'Linux 教程' }],
  },
  {
    key: 'clashx-meta',
    name: 'ClashX Meta',
    tagline: '常驻 macOS 菜单栏的轻量客户端',
    kind: '图形客户端',
    os: ['macos'],
    devices: 'Mac',
    intro: 'MetaCubeX 组织下的 macOS 客户端，以菜单栏图标的形式运行，功能集中在切换节点与模式上。只支持 macOS。',
    repo: 'https://github.com/MetaCubeX/ClashX.Meta',
    repoLabel: 'MetaCubeX/ClashX.Meta',
    releases: 'https://github.com/MetaCubeX/ClashX.Meta/releases',
    license: 'AGPL-3.0',
    tech: 'macOS 原生应用',
    latest: { tag: 'v1.4.48', date: '2026-11-13' },
    packages: ['macOS：zip 压缩包（解压后拖入“应用程序”）'],
    compat: UNTESTED,
    compatLevel: 'untested',
    detail: '/clients/clash-meta/',
    guides: [{ href: '/guides/macos/', label: 'macOS 教程' }],
  },
  {
    key: 'mihomo',
    name: 'Mihomo（内核）',
    tagline: '上面这些客户端共同使用的内核',
    kind: '内核',
    os: ['windows', 'macos', 'linux', 'android'],
    devices: '服务器、路由器、无图形界面的设备',
    intro: 'Mihomo 是内核本身，曾用名 Clash.Meta。它没有图形界面，靠一份 YAML 配置文件运行，负责解析订阅、匹配规则和转发流量。图形客户端是套在它外面的界面。',
    repo: 'https://github.com/MetaCubeX/mihomo',
    repoLabel: 'MetaCubeX/mihomo',
    releases: 'https://github.com/MetaCubeX/mihomo/releases',
    homepage: 'https://wiki.metacubex.one/',
    tech: 'Go',
    latest: { tag: 'v1.19.35', date: '2026-12-12' },
    packages: ['Windows / macOS / Linux / FreeBSD / Android 的命令行二进制', 'Linux 另有 deb / rpm / pkg.tar.zst 软件包，覆盖 amd64、arm64、armv7、mips、riscv64 等架构'],
    compat: CITED,
    compatLevel: 'cited',
    detail: '/clients/mihomo/',
    guides: [{ href: '/guides/linux/', label: 'Linux 教程' }],
  },
];

/** 内核的官方网页控制面板（不是独立客户端，随内核使用） */
export const DASHBOARD = {
  name: 'MetaCubeXD',
  repo: 'https://github.com/MetaCubeX/metacubexd',
  repoLabel: 'MetaCubeX/metacubexd',
  latest: { tag: 'v1.280.2', date: '2026-12-14' },
  intro: 'mihomo 的网页控制面板，通过内核的外部控制接口查看连接、切换代理组。',
};

/** 已停止维护的项目（核对于 2026-12-18：原仓库地址返回 404） */
export const DISCONTINUED = [
  { name: 'Clash（原版内核）', status: '原仓库已于 2023 年 11 月删除，核对时仓库地址返回 404', advice: '改用延续其配置格式的 mihomo 内核' },
  { name: 'Clash for Windows', status: '2023 年 11 月停止更新，原发行渠道已下架', advice: '网上流传的安装包来源无法核实，改用仍在维护的桌面客户端' },
];

/** 各系统的首选与备选（首选依据：灵动云资料提到 + 项目仍在更新） */
export const OS_PICK: Record<OS, { primary: string[]; alt: string[]; note: string }> = {
  windows: { primary: ['clash-verge-rev'], alt: ['flclash', 'clash-party', 'clash-nyanpasu'], note: '需要 WebView2 运行时；Windows 10 较新版本与 Windows 11 已自带。' },
  macos: { primary: ['clash-verge-rev'], alt: ['flclash', 'clashx-meta', 'clash-party', 'clash-nyanpasu'], note: '下载时区分 Intel（x64）与 Apple 芯片（aarch64 / arm64）。' },
  linux: { primary: ['clash-verge-rev'], alt: ['flclash', 'clash-nyanpasu', 'clash-party', 'mihomo'], note: '桌面发行版用图形客户端；服务器与路由器直接运行 mihomo 内核。' },
  android: { primary: ['flclash'], alt: ['cmfa'], note: '从项目发行页下载 apk，按手机 CPU 架构选择，多数新机型为 arm64。' },
  ios: { primary: [], alt: [], note: '以上开源客户端都没有 iOS 版本。Clash Verge Rev 不存在 iOS 版。灵动云资料显示 iOS 使用 Nextin，获取方式需联系灵动云客服。' },
};

export const clientByKey = (key: string) => CLIENTS.find((c) => c.key === key)!;
export const osLabel = (k: OS) => OS_LIST.find((o) => o.key === k)!.label;
