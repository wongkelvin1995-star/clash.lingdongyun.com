---
title: "Clash Meta与Mihomo有什么关系"
seoTitle: "Clash Meta和Mihomo的关系：内核更名时间线与配置兼容性"
description: "Clash Meta 与 Mihomo 是同一个内核的前后两个名字：Clash.Meta 是原版 Clash 的分支，由 MetaCubeX 维护，后更名为 mihomo。本文按时间线讲清更名经过、名称带 Meta 的客户端各是什么，以及配置兼容性。"
order: 7
category: "客户端"
keyword: "Clash Meta"
published: "2026-12-18"
updated: "2026-12-18"
minutes: 6
related:
  - { href: "/clients/mihomo/", label: "Mihomo 内核介绍" }
  - { href: "/clients/clash-meta/", label: "Clash Meta 系客户端" }
  - { href: "/articles/what-is-clash/", label: "Clash 是什么：四层结构讲解" }
  - { href: "/download/", label: "客户端官方下载入口" }
sources:
  - { href: "https://github.com/MetaCubeX/mihomo", label: "mihomo 项目仓库" }
  - { href: "https://wiki.metacubex.one/", label: "mihomo 文档站（虚空终端）" }
  - { href: "https://github.com/MetaCubeX/ClashMetaForAndroid", label: "Clash Meta for Android 项目仓库" }
  - { href: "https://github.com/MetaCubeX/ClashX.Meta", label: "ClashX Meta 项目仓库" }
---

Clash Meta 和 Mihomo 是同一个内核的前后两个名字：Clash.Meta 是原版 Clash 的分支，由 MetaCubeX 维护，后来更名为 mihomo。名字里带“Meta”的那些客户端，则是使用这个内核的图形界面，不是内核本身。

## 时间线：Clash → Clash.Meta → mihomo

| 阶段 | 发生了什么 |
| --- | --- |
| 原版 Clash | Dreamacro 用 Go 语言编写的开源规则分流代理内核，靠一份 YAML 配置运行 |
| 出现分支 | 社区在原版基础上分出 Clash.Meta，由 MetaCubeX 维护，沿用同一种配置格式并继续扩展功能 |
| 2023 年 11 月 | 原版 Clash 仓库被删除，停止维护；Clash for Windows 在同一时期停止更新 |
| 同一时期前后 | Clash.Meta 更名为 mihomo，仓库为 MetaCubeX/mihomo，文档站名叫“虚空终端” |
| 2026 年 12 月 | mihomo 仍在持续发版，本站核对时的最新版本为 v1.19.35（2026-12-12 发布） |

原版停止维护后，仍在更新的内核只剩分支这一条线。今天的教程、客户端和服务商说明里提到的“Clash 内核”，实际指的基本都是 mihomo。

## 三个名字各指什么

- **Clash**：原版内核的名字，现在更多被当作整个生态的统称。说“用 Clash”，通常是指“用某个基于 mihomo 的客户端”。
- **Clash.Meta / Clash Meta**：分支内核更名之前的名字。旧文章、旧截图和一部分客户端界面里仍然保留这个叫法。
- **mihomo**：同一个内核现在的正式名字，项目仓库和[文档站](https://wiki.metacubex.one/)都使用它。

新名字已经用了几年，大家还是习惯说 Clash，原因不复杂：配置格式没变，订阅格式没变，多数客户端的名字里也还留着 Clash 这个词。

## 名称里带 Meta 的客户端各是什么

内核没有图形界面，日常用到的是套在它外面的客户端。名字里带不带“Meta”，并不决定它用的是什么内核：

| 名称 | 它是什么 | 支持的系统 |
| --- | --- | --- |
| Clash Meta for Android（常简称 CMFA） | MetaCubeX 发布的 Android 图形客户端 | Android |
| ClashX Meta | MetaCubeX 组织下的 macOS 菜单栏客户端 | 仅 macOS |
| Clash Verge Rev | 桌面图形客户端，名字不带 Meta，内置 mihomo 内核 | Windows / macOS / Linux |
| FlClash | 多平台图形客户端，使用同一内核 | Android / Windows / macOS / Linux |
| Clash Party（原名 Mihomo Party） | 桌面图形客户端 | Windows / macOS / Linux |

两点需要留意。第一，以上客户端都没有 iOS 版。第二，这些项目的安装包都发布在各自的 GitHub 发行页，搜索“Clash Meta 下载”时出现的第三方下载站与项目无关，来源需要自己核实。按系统整理的入口在[客户端下载页](/download/)，两款带 Meta 字样的客户端的安装包形式见[Clash Meta 系客户端介绍](/clients/clash-meta/)。

## 看到“Meta 内核 / mihomo 内核”字样意味着什么

**在客户端的设置或关于页里。** “内核：Mihomo”或“Meta 内核”说的是同一个东西，只是不同客户端、不同时期的叫法。有的客户端还会同时提供稳定版和测试版内核供切换，新手保持默认的稳定版即可。

**在版本号上。** 内核版本和客户端版本是两套号码。例如本站核对时，Clash Verge Rev 是 v2.6.0，mihomo 内核是 v1.19.35，两者没有对应关系。客户端发新版时通常会带上较新的内核，所以保持客户端更新，内核一般也跟着更新。

**在服务商的说明里。** 如果看到“需要 Meta 内核”或“请使用 mihomo 内核的客户端”，意思是这份订阅的配置里用到了原版 Clash 不认识的字段或节点类型。现在仍在维护的客户端都使用 mihomo，这句话对今天的用户只有一个实际含义：不要再用已经停更的旧客户端。

## 配置兼容性如何

- **旧配置可以继续用。** mihomo 延续了原版的配置格式，`mixed-port`、`mode`、`proxies`、`proxy-groups`、`rules` 这些顶层字段的写法保持一致，为原版 Clash 写的常规配置一般可以直接读取。
- **反过来不成立。** 用了 mihomo 扩展功能的配置，放进停更的原版内核或 Clash for Windows，可能报错或者缺少一部分节点。
- **客户端之间基本通用。** 上表里的客户端读取的是同一种配置格式，同一条订阅链接理论上都能导入。差别出在各客户端的界面与附加功能上，比如是否支持在界面里覆写配置。
- **以实际导入结果为准。** 灵动云公开资料提到订阅链接可以导入 Clash Verge Rev 与 FlClash；其余同内核的客户端，灵动云资料没有提及，本站也没有逐一测试。灵动云节点使用的具体协议没有公开说明，所以无法据此推断对内核版本的要求，使用仍在更新的客户端是稳妥的做法。

如果需要查某个配置字段的写法，以 mihomo 文档站为准，不要参考年代久远的原版 Clash 教程。

## 新手怎么做

1. 不必在名字上纠结。Clash、Clash Meta、mihomo 放在今天的语境里，指向的是同一条内核线。
2. 选客户端时看两点：是否支持你的系统，项目是否仍在更新。
3. 内核通常随客户端一起更新，不需要单独下载内核文件；只有在服务器、路由器这类没有图形界面的设备上，才需要直接运行内核，说明见[Mihomo 内核介绍](/clients/mihomo/)。

## 接下来看什么

- 还没理清内核、配置、客户端和订阅之间的关系，先读[Clash 是什么](/articles/what-is-clash/)。
- 想了解桌面端常用客户端的具体功能，读[Clash Verge Rev 功能说明](/articles/clash-verge-rev-features/)。
