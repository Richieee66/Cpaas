# 决策记录

统一播放器保留一套播放时钟和阶段控制。普通场景按报文进度绘制，DNS 复用多段线路，邮件协议和 SIP 复用增强版 SVG 绘制动作。移除 iframe 和独立播放器，保留原有镜头、设备和字体来源。新增课程优先采用 scene 配置。

2026-12-25 参考 [Protocol Explorer 增强版](https://github.com/AliShafiee2003/protocol-explorer) 的镜头与分段展示方式，使用本项目的 PacketMotion 统一普通拓扑及 DNS 的传输、贴点标签与收发反馈。报文按距离匀速移动，在多段路径的中间节点短暂停留，保留业务路径、交互顺序与倍速档位。

DNS 课程参考 [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) 的 DNS 演示布局与示例报文，沿用项目已有设备 SVG。本地时间轴驱动五阶段、八条报文。路由器和互联网只作为转发路径展示，不单独产生 DNS 报文。示例地址与时间用于教学。

WhatsApp 产品课沿用 Webhook 的订单 #9527。以 BSP 接入 Meta Cloud API 为例，Sender 注册包含业务号码验证和绑定。Meta 统一承接企业授权、号码注册、模板审核与投递。企业直连 Meta 仅在嵌入式注册和号码验证时显示，单双勾随企业收到的回执更新。发送示例假定买家同意接收通知且开启已读回执。

国内短信按 CPaaS 和中国移动网络分区。业务平台检查预付费余额，受理后按优先级入队。CPaaS 网关主动拉取并选路，再提交移动网关。回执在平台内关联原请求。报备时临时展示中国移动审核与资料往返，不指定报备接口或增加常驻设备。国际短信将本地通道供应商放在运营商网络外，进入当地短信中心后向上折返至手机。

国际短信产品课固定演示自主注册 Sender 走本地通道。报备时比较通道类型，发送时匹配已开通的线路。服务器部署地域归入 CPaaS，不单列节点。报备资料和线路可用性均为教学示例。

| 状态 | 决策 | 原因 |
| --- | --- | --- |
| 已确认 | 使用 Next.js App Router、TypeScript、React 和静态导出 | 页面可静态托管，交互与课件数据在浏览器运行。 |
| 已确认 | SMPP 课只展示国际短信在号码归属国完成投递 | 典型用户是中国企业的海外注册客户。课程以英国号码身在英国为例。 |
| 已确认 | 用一条线路演示 HTTPS 与 SMPP | 企业经 HTTPS 接入，CPaaS 在教学示例中经 SMPP 直连英国运营商。协议由双方实际接口决定。 |
| 已确认 | 说明本地查路和两端回执 | 示例采用经典 GSM 查路。SMPP 回执和 HTTPS Webhook 对应不同链路，受理响应与送达各自有明确的状态。 |
| 已确认 | 使用蓝白工作台与逐步动画 | 教学阶段、图表和记录需要联动。2026-12-10 用户要求参照 Protocol Explorer，并允许复用其部分 Logo 与 SVG 素材；保留自己的课程内容及参考来源链接。 |
| 已确认 | GitHub 为开发和交接入口 | 以 Issue、分支、PR 与仓库文档恢复上下文。托管平台保存部署记录。 |
| 已确认 | 播放状态由独立 hook 管理，跳转后的事件视为已完成 | 避免画面进度与计时进度不同步；继续播放直接进入下一条，暂停保留当前进度。 |
| 已确认 | 课程说明与详情字段集中在课程数据，时序图按角色数量布局 | 减少界面中的课程特例，为第二门课保留复用边界。 |
| 已确认 | CMPP、SGIP、SMGP 共享教学主线但保留协议差异 | 三者均可展示会话建立、提交、异步投递结果与上行消息；SGIP 使用 12 字节复合序列号及独立 REPORT 命令，SMGP 用 DELIVER 的 IsReport 区分报告和普通上行。共享播放器，不复用报文定义。 |
| 已确认 | 国内短信协议课程从通用企业系统 HTTPS 请求开始 | 将企业接入层与 CPaaS 到运营商网关的协议层分开展示；企业角色采用通用名称，SGIP/SMGP 课程明确标注对应中国联通/中国电信。 |
| 待验证 | 连接 Vercel 做预览和生产部署 | 当前可静态导出，需在实际账号下验证 GitHub 连接、构建结果和设备可达性。 |

## 2026-12-28 DNS 演示与报文框

参照 [Protocol Explorer 增强版](https://github.com/AliShafiee2003/protocol-explorer) 中文 DNS 示例，五个阶段组织八条 UDP 报文。域名输入、缓存提示和结尾摘要跟随同一时间轴。其他课程沿用各自的业务路径与报文字段，共享标注和播放组件。

## 2026-12-28 静态工作台迁移

采用 Vite 构建 React 单页应用。公共类型与镜头、路径、播放逻辑放入 src/engine。课程目录配置展示差异，工作台无需匹配课程名称或命令字符串。保留 DNS 独立绘图组件以支持逐级展开和域名输入。

## 2026-12-28 邮件协议课程

参考 [Protocol Explorer 增强版](https://github.com/AliShafiee2003/protocol-explorer) 的 SMTP 和 IMAP 场景、命令顺序和示例时间，分别演示提交与中继、服务器邮箱同步。两门课不串播，不共享邮箱状态。模拟凭据已隐藏，IDLE 等待时间压缩，提示不额外计为报文。

## Email 产品课程

六阶段演示企业发信与投递回调，使用通用拓扑和六列报文流。三条 DKIM CNAME 合并为一个配置动作，具体值在报文详情。域名验证后直接提交邮件，假设发件人和生产权限已配置。投递事件依据收件服务器接受邮件的结果，手机同步与回调可独立进行。

## RCS 跨网示例

以 [Google RBM 业务接口](https://developers.google.com/business-communications/rcs-business-messaging/guides/get-started/how-it-works) 示意平台侧交互。目的网采用[国内 5G 消息试点架构](https://www.telecomsci.com/zh/article/doi/10.11959/j.issn.1000-0801.2023075/)的网关与 5GMC 分工，源网折叠到 RBM。该图不表示 Google 与具体国内运营商的商用互联。按 [GSMA RCC.07](https://www.gsma.com/solutions-and-impact/technologies/networks/wp-content/uploads/2025/03/RCC.07-v15.0.pdf) 选用可由 SIP MESSAGE 承载的短独立消息示例。送达及显示采用 IMDN，按钮回传单列。省略 SIP 事务应答及媒体下载。
