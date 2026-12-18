---
title: "Clash是什么？2026-2027 Clash客户端与网络连接基础知识"
seoTitle: "Clash是什么：内核、配置文件、图形客户端与订阅的四层结构讲解"
description: "Clash是什么？它是按规则分流的开源代理内核，本身不带节点。本文用内核、配置文件、图形客户端、订阅四层结构讲清一次连接如何发生，并说明 2023 年后生态的变化与新手的入手顺序。"
order: 1
category: "Clash 基础"
keyword: "Clash是什么"
published: "2026-12-18"
updated: "2026-12-18"
minutes: 7
related:
  - { href: "/clash/", label: "Clash 是什么（知识页）" }
  - { href: "/clients/", label: "Clash 客户端生态阵容" }
  - { href: "/articles/clash-meta-and-mihomo/", label: "Clash Meta 与 Mihomo 有什么关系" }
  - { href: "/guides/subscription/", label: "订阅导入与安全教程" }
sources:
  - { href: "https://github.com/MetaCubeX/mihomo", label: "mihomo 项目仓库" }
  - { href: "https://wiki.metacubex.one/", label: "mihomo 文档站（虚空终端）" }
  - { href: "https://github.com/clash-verge-rev/clash-verge-rev", label: "Clash Verge Rev 项目仓库" }
---

Clash 是一个按规则分流的开源代理内核。今天人们说的 Clash，多数时候指它的后继内核 mihomo，以及套在这个内核外面的图形客户端。它本身不带任何节点，节点来自服务商提供的订阅链接。

## 先说结论：Clash 是工具，不是服务

不少人装好客户端后发现什么都连不上，原因通常只有一个：Clash 只是软件，导入订阅之前，它手里没有任何可用的节点。记住下面三句话，后面的名词就不容易混：

- **Clash / mihomo 是内核**，负责决定每条网络请求怎么走。
- **Clash Verge Rev、FlClash 这些是图形客户端**，是套在内核外面的操作界面。
- **节点和订阅链接来自服务商**（俗称“机场”），不来自内核，也不来自客户端的开发者。

定义和各组成部分的速查放在 [Clash 知识页](/clash/)。这篇文章换一个角度：顺着一次连接的发生过程，把四层结构走一遍。

## 四层结构：内核、配置文件、图形客户端、订阅

### 第一层：内核

内核是真正处理流量的程序。它在本机打开一个端口，接收浏览器等应用交过来的请求，拿请求的目标地址去比对规则，再决定这条请求是直连、交给某个节点，还是拒绝。内核没有窗口，也不会自己找节点，它只认一份配置文件。原版 Clash 内核用 Go 语言写成，现在仍在更新的是 [mihomo](https://github.com/MetaCubeX/mihomo)。

### 第二层：配置文件

配置文件是一份 YAML 文本，内核的全部行为都写在里面。下面是一段最小结构示意，节点信息全部是占位内容，不能直接使用：

```yaml
mixed-port: 7890          # 本机监听端口，HTTP 与 SOCKS 共用
mode: rule                # rule 按规则；global 全部走代理；direct 全部直连

proxies:                  # 节点列表，由服务商提供
  - name: "示例节点-A"
    type: ss              # 协议类型由服务商决定，这里仅作示意
    server: node-a.example.com
    port: 443
    cipher: aes-128-gcm
    password: "xxxx"

proxy-groups:             # 代理组：把节点编成可以切换的一组
  - name: "节点选择"
    type: select          # 手动选择；另有 url-test、fallback、load-balance
    proxies: ["示例节点-A", DIRECT]

rules:                    # 规则：从上往下匹配，命中一条就停止
  - DOMAIN-SUFFIX,example.com,节点选择
  - DOMAIN-SUFFIX,example.org,DIRECT
  - MATCH,节点选择
```

读懂三块就够用：`proxies` 回答“有哪些节点”，`proxy-groups` 回答“节点怎么编组、怎么选”，`rules` 回答“哪些地址交给哪一组”。实际拿到的配置里还常见 `proxy-providers`、`rule-providers`（把节点和规则放在外部文件里定期更新）、`dns`（域名解析方式）和 `tun`（虚拟网卡模式），初次使用不需要手动改它们。

### 第三层：图形客户端

手写 YAML、用命令行启动内核，对多数人来说太麻烦，于是有了图形客户端。它替你做四件事：下载订阅并保存成配置，启动内核，把代理组和节点列成可以点选的界面，提供“系统代理”和“TUN 模式”的开关。客户端自己不提供节点，换一个客户端也不会让节点变多。各系统有哪些仍在维护的选择，见[客户端生态阵容](/clients/)。

### 第四层：订阅

订阅链接是服务商给你的一个 URL，形如 `https://example.com/sub?token=xxxx`。客户端定期下载这个地址，得到的内容就是上面那种配置，节点、代理组和规则都在里面。服务商增减节点后，你在客户端里更新一次订阅就能同步，不用自己改文件。链接里的 token 与账号绑定，相当于凭证，不要发给别人。

### 把四层串起来

1. 你把订阅链接粘贴进客户端，客户端下载得到配置文件。
2. 客户端启动内核，内核加载这份配置，开始监听本机端口。
3. 你打开“系统代理”，浏览器的请求被交给这个端口。
4. 内核用 `rules` 从上往下匹配，得出这条请求属于哪个代理组。
5. 代理组里当前选中的节点把请求转发出去；命中 `DIRECT` 的请求不经过节点，直接发出。

系统代理只接管遵循系统代理设置的应用。开启 TUN 模式后，内核通过一块虚拟网卡接收流量，覆盖面才接近全局。

## 2023 年之后，生态发生了什么变化

- **原版 Clash 停止维护。** 原仓库在 2023 年 11 月被删除，Clash for Windows 也在同一时期停止更新。
- **内核由分支接续。** 原版的分支 Clash.Meta 由 MetaCubeX 维护，后来更名为 mihomo，沿用了 Clash 的配置格式。
- **客户端换了一批。** 现在活跃的 Clash Verge Rev、FlClash、Clash Meta for Android 等，内置的都是 mihomo 内核。

对新手的实际影响有两点。第一，旧教程里推荐的 Clash for Windows 已经不再更新，网上流传的安装包来源无法核实，不建议再装。第二，看到“Clash Meta”“mihomo 内核”这些字样不用困惑，它们指的是同一条延续下来的内核线。

## 新手该从哪里入手

按下面的顺序做，可以少走弯路：

1. **先确认节点从哪来。** 没有订阅，客户端装了也用不了，而每家服务商的规定不同。以灵动云为例：它默认通过自己的官方客户端提供服务，不需要订阅链接；想在 Clash 客户端里使用，需要年付订单且该订单实付达到 ¥200，再向灵动云客服申请订阅链接，不是所有套餐都能拿到。细节见[订阅服务与申请条件](/subscription/)。
2. **按系统选一个仍在更新的客户端。** 对照下面的表格。
3. **只从项目自己的发行页下载安装包。** 不用搜索结果里来源不明的下载站。
4. **导入订阅，先用规则模式。** 具体步骤见[订阅导入教程](/guides/subscription/)。

| 系统 | 可以考虑的客户端 |
| --- | --- |
| Windows / macOS / Linux | Clash Verge Rev、FlClash |
| Android | FlClash、Clash Meta for Android |
| iOS | 上述开源客户端都没有 iOS 版 |

## 接下来看什么

- 想分清它和 VPN 的差别，读[Clash 与 VPN 有什么区别](/articles/clash-vs-vpn/)。
- 想知道几个名字的来历，读[Clash Meta 与 Mihomo 的关系](/articles/clash-meta-and-mihomo/)。
