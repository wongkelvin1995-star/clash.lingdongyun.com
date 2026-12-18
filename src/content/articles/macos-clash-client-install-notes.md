---
title: "macOS Clash客户端选购与安装注意事项"
seoTitle: "macOS Clash客户端安装须知：芯片架构、安装包形式与Gatekeeper"
description: "macOS Clash客户端有五款可选，都是开源软件。本文说明 Intel 与 Apple 芯片安装包怎么选，dmg、pkg、zip 分别属于哪款客户端，Gatekeeper 提示如何处理，以及与灵动云 macOS 客户端并存时的注意点。"
order: 12
category: "系统兼容"
keyword: "macOS Clash客户端"
published: "2026-12-18"
updated: "2026-12-18"
minutes: 7
related:
  - { href: "/guides/macos/", label: "macOS 配置教程" }
  - { href: "/download/", label: "客户端下载入口汇总" }
  - { href: "/clients/clash-meta/", label: "Clash Meta 系客户端" }
  - { href: "/articles/clash-verge-rev-features/", label: "Clash Verge Rev 功能介绍" }
sources:
  - { href: "https://github.com/clash-verge-rev/clash-verge-rev/releases", label: "Clash Verge Rev 发行页" }
  - { href: "https://github.com/concord-net/FlClash/releases", label: "FlClash 发行页" }
  - { href: "https://github.com/mihomo-party-org/clash-party", label: "Clash Party 项目仓库" }
  - { href: "https://github.com/libnyanpasu/clash-nyanpasu", label: "Clash Nyanpasu 项目仓库" }
  - { href: "https://github.com/MetaCubeX/ClashX.Meta", label: "ClashX Meta 项目仓库" }
---

Mac 上可选的 Clash 系客户端，本站核对过来源的有五款，全部是开源软件，下载不收费；需要花钱的是服务商的订阅，不是客户端。安装时最容易出错的地方有两处：芯片架构选错，以及第一次打开被 Gatekeeper 拦住后不知道该不该放行。

## 五款客户端一览

| 客户端 | 界面形态 | 安装包形式 | 芯片支持 | 核对时的版本 |
| --- | --- | --- | --- | --- |
| Clash Verge Rev | 完整窗口 | dmg | Intel（x64）与 Apple 芯片（aarch64）各一个包 | v2.6.0（2026-12-15） |
| FlClash | 完整窗口 | dmg | Intel（amd64）与 Apple 芯片（arm64） | v0.9.6（2026-12-15） |
| Clash Party | 完整窗口 | pkg | Intel 与 Apple 芯片；另有 Catalina 构建 | v2.0.5（2026-11-20） |
| Clash Nyanpasu | 完整窗口 | dmg | Intel 与 Apple 芯片 | v2.0.1（2026-10-31） |
| ClashX Meta | 菜单栏图标 | zip | 以项目发行页为准 | v1.4.48（2026-11-13） |

五款都使用 mihomo 内核，是各自独立的开源项目，不是灵动云开发的。版本核对于 2026-12-18，各项目的发行页入口见 [客户端下载入口汇总](/download/)。

## 先确认芯片：Intel 还是 Apple 芯片

点屏幕左上角的苹果菜单，打开“关于本机”。看到“芯片”一栏写着 Apple M 系列，就是 Apple 芯片；看到“处理器”一栏带 Intel 字样，就是 Intel 机型。

发行页上的文件名用的是架构代号，对应关系如下：

- **aarch64、arm64**：Apple 芯片
- **x64、amd64、x86_64**：Intel

Apple 芯片的包在 Intel Mac 上无法运行；反过来，Intel 的包在 Apple 芯片 Mac 上即使能靠系统转译启动，也没有理由这样用，直接下载对应的包。系统版本较旧的 Mac，可以留意 Clash Party 单独提供的 Catalina 构建；其他客户端支持的最低 macOS 版本以各项目发行说明为准。

## dmg、pkg、zip 有什么不同

- **dmg（磁盘映像）**：双击挂载后，把应用图标拖进“应用程序”文件夹。Clash Verge Rev、FlClash、Clash Nyanpasu 用这种形式。
- **pkg（安装器）**：双击后按向导一步步完成，过程中通常要输入本机管理员密码。Clash Party 用这种形式。
- **zip（压缩包）**：解压得到应用本体，手动拖进“应用程序”。ClashX Meta 用这种形式。

三种形式装出来的都是普通的 Mac 应用，区别只在安装过程。pkg 可能在系统里放置应用之外的组件，卸载时按项目说明操作更干净。

## Gatekeeper 拦截：只对来源确定的包放行

没有经过 Apple 公证或签名的应用，第一次打开时会被 Gatekeeper 拦下，提示无法验证开发者。某个版本会不会出现这个提示，取决于它的签名情况。处理方法是打开“系统设置 › 隐私与安全性”，在页面下方找到被拦截的应用，选择“仍要打开”。

这一步的含义需要想清楚：Gatekeeper 的工作是替你确认软件来自可识别的开发者、没有被改动过；你手动放行，等于自己为这个文件担保。所以只有在来源能确认时才应该这样做：

1. 安装包是从项目仓库的 Releases 页下载的，地址栏里的组织名和仓库名与项目一致。
2. 发行页提供校验文件的，下载后比对一遍。FlClash 提供 SHA256SUMS，Clash Party 提供 .sha256 文件，可以在终端里运行 `shasum -a 256 文件名` 后比对；Clash Verge Rev 提供的是 .sig 签名文件。
3. 来自网盘、下载站，或者标着“汉化版”“破解版”“去广告版”的安装包，不要放行。

也不要为了省事去全局关闭 Gatekeeper，那会让之后所有来路不明的软件都少掉这道检查。

## 菜单栏型还是完整窗口型

ClashX Meta 常驻在菜单栏，功能集中在切换节点和代理模式上。它适合配置已经稳定、平时只需要切换的人。

Clash Verge Rev 这类完整窗口型客户端提供订阅管理、规则与连接查看、日志、覆写等页面，适合同时管理几份订阅，或者经常需要查“某个网站为什么打不开”的人。各功能模块的用途见 [Clash Verge Rev 功能介绍](/articles/clash-verge-rev-features/)。

打算搭配灵动云使用的话，还要考虑一点：灵动云公开资料提到可导入的客户端是 FlClash、Clash Verge Rev 和 Mihomo，ClashX Meta、Clash Party、Clash Nyanpasu 没有被提到，本站也没有测试。它们同为 mihomo 内核、读取同一种配置格式，能否正常使用以拿到订阅后的实际结果为准。

## TUN 模式与系统权限

系统代理模式修改的是 macOS 网络设置里的代理项，只影响遵循系统代理的应用；终端里的命令行工具通常不读取它，需要单独设置代理环境变量。

TUN 模式通过虚拟网卡接管全部流量，必须取得管理员授权。不同客户端的实现不一样，有的会安装一个后台辅助服务，有的会请求添加系统扩展或网络配置，弹窗的样子和次数以各项目文档为准。看到要求输入密码的系统弹窗时，先确认它是你刚才在客户端里的操作触发的，再输入。

## 与灵动云官方 macOS 客户端并存

灵动云默认通过自己的官方客户端提供服务，macOS 版在灵动云用户中心获取，所有套餐可用，不需要订阅链接。改用 Clash 系客户端则需要订阅链接，年付订单且实付达到 ¥200 才可以向客服申请，最终资格由客服确认，细节见 [灵动云 Clash 订阅政策说明](/articles/lingdongyun-clash-subscription-policy/)。

两类客户端可以装在同一台 Mac 上，但不要同时接管网络。它们都可能改写系统代理设置或建立虚拟网卡，后启动的会覆盖先启动的，其中一个退出时又可能把设置清掉，结果是网络时通时断。具体做法：

- 同一时间只让一个客户端开启系统代理或 TUN。
- 切换前，先在正在使用的客户端里关闭代理，再退出它。
- 开机自启只留一个。

## 接下来看什么

- 分步安装与导入订阅：[macOS 配置教程](/guides/macos/)
- ClashX Meta 的来源与安装包信息：[Clash Meta 系客户端](/clients/clash-meta/)
- 还没分清客户端、内核与订阅：[Clash 是什么](/clash/)
