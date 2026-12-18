---
title: "Clash Verge Rev客户端功能及设备兼容性介绍"
seoTitle: "Clash Verge Rev功能详解：系统代理、TUN模式、覆写与支持设备"
description: "Clash Verge Rev 是只支持 Windows、macOS、Linux 的开源桌面客户端，内置 mihomo 内核。本文按功能模块说明订阅管理、系统代理与 TUN 的取舍、覆写的用途，并列出各系统的架构与安装包形式。"
order: 5
category: "客户端"
keyword: "Clash Verge Rev"
published: "2026-12-18"
updated: "2026-12-18"
minutes: 7
related:
  - { href: "/clients/clash-verge-rev/", label: "Clash Verge Rev 软件卡片" }
  - { href: "/guides/windows/", label: "Windows 配置教程" }
  - { href: "/guides/macos/", label: "macOS 配置教程" }
  - { href: "/articles/clash-meta-and-mihomo/", label: "Clash Meta 与 mihomo 的关系" }
sources:
  - { href: "https://github.com/clash-verge-rev/clash-verge-rev", label: "Clash Verge Rev 项目仓库" }
  - { href: "https://github.com/clash-verge-rev/clash-verge-rev/releases", label: "Clash Verge Rev 发行页" }
  - { href: "https://www.clashverge.dev/", label: "Clash Verge Rev 项目文档" }
  - { href: "https://github.com/concord-net/FlClash", label: "FlClash 项目仓库" }
  - { href: "https://github.com/mihomo-party-org/clash-party", label: "Clash Party 项目仓库" }
---

Clash Verge Rev 是一款只在电脑上运行的开源图形客户端，支持 Windows、macOS 和 Linux，内置 mihomo 内核。它负责读取订阅、切换节点、接管本机流量，本身不提供任何节点。下面按功能模块说明它能做什么、适合哪些设备，以及它做不到的事。

## 它在整套工具里的位置

使用 Clash 涉及三样东西，经常被混在一起说：

- **服务商**：提供节点和订阅链接，例如灵动云。
- **内核**：解析配置、匹配规则、转发流量的程序。现在通行的是 mihomo（曾用名 Clash.Meta）。
- **客户端**：套在内核外面的图形界面，让你用鼠标完成导入订阅、切换节点这些操作。

Clash Verge Rev 属于第三类，安装包里已经带了 mihomo，不需要另外下载内核。项目使用 Tauri（Rust + TypeScript）开发，以 GPL-3.0 许可证开源；本站在 2026-12-18 核对 [项目发行页](https://github.com/clash-verge-rev/clash-verge-rev/releases) 时，最新版本是 2026-12-15 发布的 v2.6.0。它是独立的开源项目，不是灵动云开发的。内核与客户端的名称来历，在 [Clash Meta 与 mihomo 的关系](/articles/clash-meta-and-mihomo/) 里有单独说明。

## 功能模块：每一项用来做什么

### 订阅管理与定时更新

把服务商给的订阅链接粘贴进去，客户端会下载一份配置文件，里面是节点列表、代理组和分流规则。可以同时保存多份订阅并在其中切换，也可以设置更新间隔，让客户端自动拉取最新内容。服务商调整节点后，你不需要重新导入。

### 代理组、节点切换与延迟测试

代理组是订阅里预先分好的节点集合，例如按地区分组，或者“自动选择”一类的组。你可以在组内手动指定节点，也可以交给自动组处理。延迟测试会对节点发起一次请求并显示耗时，用来判断节点连不连得上、响应快不快；它不代表下载速度，两者的区别见 [节点延迟、带宽与流量怎么看](/articles/clash-node-latency-bandwidth-traffic/)。

### 规则、连接与日志

这三个页面用来回答“这个网站到底走了哪条线”。连接页列出当前每条连接命中的规则和使用的节点，日志页记录内核的运行信息。某个网站打不开时，先看它命中的是直连还是代理，比反复换节点更快找到原因。

### 系统代理与 TUN 模式

这是两种接管流量的方式，区别在于管得多宽：

| 方式 | 原理 | 管得到的程序 | 需要的权限 |
| --- | --- | --- | --- |
| 系统代理 | 修改操作系统的代理设置 | 遵循系统代理设置的程序，主要是浏览器和多数日常软件 | 普通权限 |
| TUN 模式 | 创建一块虚拟网卡，从网络层接管流量 | 基本覆盖本机所有程序，包括终端工具和不读取系统代理的软件 | 管理员权限，或先安装服务 |

只是浏览网页，开系统代理就够了，出问题也容易排查。需要让命令行工具或不支持代理设置的软件也走代理时，再开 TUN。TUN 会和其他同样创建虚拟网卡的软件互相影响，不用时关掉更省心。

### 覆写

订阅每次更新都会覆盖本地文件，直接手改订阅内容留不住。覆写是在原订阅之上叠加一层本地修改，有合并和脚本两种形式：原订阅不动，更新之后修改会重新套用。常见用途是追加几条自己的分流规则，或者调整端口、DNS 这类参数。刚入门时可以完全不碰它。

### 切换内核版本

客户端允许在内置的内核版本之间切换。订阅里出现当前内核不认识的配置项时，换用较新的内核是常见的处理办法；具体提供哪些版本，以项目发行说明为准。

## 设备与架构兼容

| 系统 | 支持的架构 | 安装包形式 | 说明 |
| --- | --- | --- | --- |
| Windows | x64、ARM64 | 安装程序 | 另有内置 WebView2 的 fixed_webview2 版本，供缺少 WebView2 运行时的电脑使用 |
| macOS | Intel（x64）、Apple 芯片（aarch64） | dmg | 两种芯片各有一个包，下载时要对应 |
| Linux | amd64、arm64、armhf | deb、rpm | 对应 Debian / Ubuntu 系与 Fedora / RHEL / openSUSE 系 |
| Android、iOS | 无 | 无 | 没有手机版本 |

各系统的最低版本要求以项目发行说明为准。安装包来源与校验信息整理在 [Clash Verge Rev 软件卡片](/clients/clash-verge-rev/)。

## 它做不到的事

- **没有手机版**。项目只发布桌面安装包，网上自称“Clash Verge Rev 安卓版”或“iOS 版”的安装包与该项目无关。
- **不提供节点**。没有订阅链接，装好之后只是一个空界面。
- **不改变线路质量**。节点快慢取决于服务商的线路和你本地的网络，客户端只是按配置转发。

## 与 FlClash、Clash Party 的定位差别

三款都使用 mihomo 内核，读取同一种配置格式，差别主要在覆盖的平台和打包方式：

- **Clash Verge Rev**：Tauri 构建，只做桌面三个系统；在 Windows 上依赖 WebView2。
- **FlClash**：Flutter 构建，同时覆盖 Android 与桌面，手机和电脑界面一致；Windows 另有便携版，Linux 另有 AppImage。
- **Clash Party**（原名 Mihomo Party）：Electron 构建，只做桌面；发行页额外提供面向 Windows 7 和 macOS Catalina 的构建。

想在手机和电脑上用同一套界面，看 FlClash；电脑系统较旧，看 Clash Party 的兼容构建；只在较新的桌面系统上使用，三款都在可选范围内。

## 搭配灵动云时要先确认的事

Clash Verge Rev 需要订阅链接才能工作，而灵动云并不是所有套餐都提供订阅链接：公开资料显示，年付订单且实付达到 ¥200 才可以向客服申请，最终资格由客服确认。灵动云资料称其订阅链接可导入 Clash Verge Rev，本站没有做逐版本测试。申请条件的细节见 [灵动云 Clash 订阅政策说明](/articles/lingdongyun-clash-subscription-policy/)。

## 接下来看什么

- 准备在电脑上安装并导入订阅：[Windows 配置教程](/guides/windows/)
- 手机上该用哪款客户端：[Android 客户端来源核对](/articles/android-clash-client-sources/)
