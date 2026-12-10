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
