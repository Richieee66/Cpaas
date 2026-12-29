# Protocol Explorer 桌面参考

- 来源：https://protocol-explorer-alpha.vercel.app/
- 检查日期：2026-12-10。用户要求先制作可展示的桌面版本，并允许复用部分 Logo 素材；手机预览不在本轮验收范围。
- 路由映射：参考站 `/` → 本地 `/`。原站 HTTP 等课程不迁移，本地继续使用 SMPP 英国本地投递的 6 个角色、3 个阶段、14 条交互。

## 页面与文件

1440×900 对照：76px 顶栏；左侧 316px 课程栏；右侧 277px 详情栏；中间自适应画布；底部 228px 报文流。蓝白配色、2px 圆角、细边框、等宽字体、紧凑控件和等距 SVG 插画。

- `src/components/LearningWorkspace.tsx`：头部、课程分类、折叠、侧栏、全屏、主题及视图布局。
- `src/Topology.tsx`：本地设备素材、网格、焦点镜头、透明度和报文动画。
- `src/components/PacketRecords.tsx`：协议色标、播放工具与到达后出现的报文记录。
- `src/components/LessonSearch.tsx`：搜索及上下键选择。
- `src/style.css`：对照后的桌面尺寸与视觉规则。

## 素材映射

以下 SVG 从来源页面的可见 DOM 提取，包含原图形依赖的渐变和颜色变量。独立保存为可编辑矢量文件；没有复用原站生产 JavaScript。

| 来源 | 本地文件 | 用途 |
| --- | --- | --- |
| 页眉 `.logo-cube` | `public/reference/protocol-explorer/logo.svg` | 页眉 Logo；同时用于 `src/app/icon.svg` |
| 网络图 `[data-node=client] .device` | `public/reference/protocol-explorer/client.svg` | 中国企业应用 |
| 网络图 `[data-node=web] .device` | `public/reference/protocol-explorer/web.svg` | CPaaS 平台 |
| 网络图 `[data-node=dns] .device` | `public/reference/protocol-explorer/dns.svg` | SMSC 与 HLR 的设备外观 |
| 网络图 `[data-node=router] .device` | `public/reference/protocol-explorer/router.svg` | MSC 的设备外观 |
| `/assets/noto-sans-mono-BL_PiRmr.woff2` | `public/reference/protocol-explorer/noto-sans-mono.woff2` | 原站 Noto Sans Mono 字体；中文回退系统字体 |

设备图仅表示网络角色，角色名称与教学说明以本地数据为准。手机插画为本地 SVG，补充原站默认 HTTP 图中没有的手机角色。页眉保留参考站链接；外部 SMPP 规范链接保留原目的地。

## 第一版边界

已对照总览、单步、播放、时序、搜索和深色主题。保留本地播放器的事件计时模型与进度条；根据用户反馈，倍速已缩减为 0.5×、1×、1.5×、2×，传输使用按协议着色的直线圆点，阶段显示绿色完成标志与蓝色旋转进度环。未照搬原站独立的教学镜头与数据包时间模型。中文排版、SMPP 的线路布局、手机图形及深色素材处理仍与原站有差异。

本地截图与检查脚本位于被忽略的 `output/playwright/`：`source-overview-1440.png`、`source-step-1440.png`、`clone-overview-1440.png` 等。后续根据用户观感调整，不能将本轮称为所有状态逐像素一致。

## 2026-12-25 中文排版与拓扑设备

- 参考站简体中文首页 / 对应本地 /，入口在 src/app/page.tsx，中文字体回退及字号在 src/style.css。保留本地课程、顶部工具和移动端目录布局。
- 在 1600×940、1920×1080 和 390×844 对照 DNS 总览。桌面品牌 27px，目录标题 20px，课程 14px / 12.6px，概览正文 12.2px / 19.5px，表格 13px。沿用本地 Noto Sans Mono 字体文件。
- 原站首页 SVG 中的 internet 设备组保存到 public/reference/protocol-explorer/internet.svg，补入独立阴影定义。复用已有 client、web、dns、router。src/components/DnsTopology.tsx 和 src/Topology.tsx 显示设备；手机、用户和队列沿用本地绘图并统一描边与投影。
- src/components/PacketMotion.tsx 仅放大报文标签 26%，保持圆点尺寸、短间距及运动路径。

## SMTP 与 IMAP 原版动画

来源为 [AliShafiee2003/protocol-explorer](https://github.com/AliShafiee2003/protocol-explorer)，原项目作者 Dilum Sanjaya。取自 assets/index-4NePqLyW.js、index-D7FMEo1m.css、zh-DWvsr0s_.js 和对应的 Iosevka 字体。字体许可见 public/reference/mail/Iosevka-LICENSE.md。

从发布包提取 SMTP、IMAP 依赖的 SVG、镜头、时间轴、动画与中文词条，增加按报文定位能力并遮盖示例凭据。原始应用外壳与其他课程不加载。增强版仓库未附明确的项目许可，公开分发前需确认授权。

## SIP 网络电话

增强版 GitHub 发布包 index-4NePqLyW.js 未包含 SIP。课程取自 Dilum Sanjaya 的 [Protocol Explorer 在线版](https://protocol-explorer-alpha.vercel.app/) 的 index-CsSDR2OZ.js 和 zh-AH-lIMHP.js。仅提取 SIP 课程、中文词条、SVG、渲染器和播放控制，增加工作台按报文定位，复用现有网络样式和字体。课程元数据在 src/lessons/protocols/sip-data.json，交互说明在 sip.ts。公开分发前请确认上游授权。
