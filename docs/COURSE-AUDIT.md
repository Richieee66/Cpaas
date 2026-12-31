# 课程概览与演示核查

2026-12-31，基于本地工作区。编号对应「报文流」从 1 开始的序号。核对了 9 门协议和 5 门产品的课程说明、拓扑实体、事件方向及报文详情。第一组问题已在本地修正。第二组仍待讨论，使用修正后的报文序号。示例中的平台私有接口、合同及运营商现网配置无法从公开文档确认。

## 已修正的报文与说明

| 课程与序号 | 原问题 | 当前演示 |
|---|---|---|
| SGIP 4–5、7–8、12–13、16–17、19–20 | 应答单独递增序号 | 每组应答回显对应请求的完整序列号。 |
| SMGP 4–5、7–8、12–13、16–17、19–20、21–22 | 应答单独递增序号 | 登录、提交、报告、上行、心跳和退出各自成对。 |
| SGIP 7、8、12 | 提交应答和投递报告使用不同关联依据，时间字段过长 | 报告引用提交序列号，报告本身使用独立序列号。时间分量使用 MMDDhhmmss。 |
| SGIP、SMGP 7 | 正文字节数与编码不符 | 示例将 SGIP 编码 15 约定为 GBK，正文 37 字节。SMGP 示例使用 UCS2，正文 46 字节。实际接入以通道约定为准。 |
| CMPP 9、14–15、20–21 | 消息编号解出的小时为 29，日期与报告不符 | 编号分别对应 12 月 18 日 10:00:02、10:01:00、10:01:30。报告正文引用原提交编号。 |
| DNS 5 | Authority 只列一条 NS | 详情列出 ns1 与 ns2，与胶水记录对应。 |
| SMTP 33 | 信封缺少标题中的 SIZE 参数 | MAIL FROM 携带 SIZE=1316。 |
| Email 22–25 | 加密后问候与提交信封合并，未展示能力应答 | 先发送 EHLO，收到 250 PIPELINING 再连续提交三条命令。全课共 35 条交互。 |
| WhatsApp 14 | 订阅与计费被描述为同一操作 | subscribed_apps 只说明订阅消息和发送状态回调。 |

短信依据包括 [CMPP 2.0 第 7.4.5 节](https://www.kannel.org/~tolj/specs/CMPP2/CMPP-2.0.pdf#page=19)、[SGIP 1.2 转载](https://www.renrendoc.com/paper/95843027.html) 和 [SMGP 实现参考](https://github.com/symphos/rsms/blob/main/docs/protocols/02-smgp.md)。转载和实现仅作旁证，具体版本以运营商接入文档为准。邮件可核对 [STARTTLS 后的能力协商](https://www.rfc-editor.org/rfc/rfc3207.html#section-4.2)、[流水线条件](https://www.rfc-editor.org/rfc/rfc2920.html#section-3.1) 和 [SIZE 参数](https://www.rfc-editor.org/rfc/rfc1870.html)。WhatsApp 参见 [Meta 嵌入式注册](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup)。

## 第二类问题

以下按报文流定位。IMAP 已在概览注明版本，其余项目待确认。建议先对照 CMPP 第 19 条讨论 SGIP、SMGP 的上行链路，再核对国内短信，最后逐项处理其他课程。确认后将结论及验证结果写回对应行。

| 课程与序号 | 需要判断的地方 | 建议 |
|---|---|---|
| SMPP 3、5–10 | 直接提交默认已绑定。HLR、MSC 属于所选运营商内部路由示例，无法代表全部英国网络。 | 保留经典路由，在提交时说明复用已有连接。参见 [SMPP 3.4](https://smpp.org/SMPP_v3_4_Issue1_2.pdf)。 |
| CMPP 概览、拓扑与正文 | 课程仍出现「云速物流」，与其他课程的通用企业名称不一致。 | 确认是否统一为「企业系统」，并同步核对签名、正文、字段长度和报文映射。 |
| SGIP、SMGP 15–16 | 用户回复到短信中心，下一条直接从网关出发。CMPP 19 单独画出了中间一跳。 | 若要求链路连续，两课各补一条短信中心到网关的转发。 |
| 国内短信 22、25–26、30 | report=true 是平台简写。拓扑把寻址合并到服务网络节点。网关收到投递报告后未画应答。 | 在业务课标注简化，或与 CMPP 8、14–15 对齐。区分平台参数和 Registered_Delivery。 |
| 国际短信 5–9 | 英国本地企业资质和 Sender 报备取决于供应商与名称保护政策。 | 保留选定通道案例，以供应商实际规则核对。[英国通道示例](https://www.twilio.com/en-us/guidelines/gb/sms)不能替代自家合同。 |
| WhatsApp 11、16、21–24 和 Webhook 4–8、13 | 两课沿用订单号、号码 ID 和消息 ID，WABA 编号却不同，模板语言为 en 与 en_US，平台应答也分别在 Meta 受理之前和之后。 | 若两课讲同一笔订单，统一数据和时序。若讲两种架构，分别标明异步受理与等待下游受理。 |
| RCS 3–9、25–29 | 能力查询还要匹配卡片功能。若按 Google API 演示，调用方在请求里提供 UUID，RCS-9527 只能作示例别名。固定 VIEW_TRACKING 也没有说明多笔订单如何区分。 | 保留短信回落提示，明确号码 A 支持本卡片。确认是展示平台抽象还是 [Google API](https://developers.google.com/business-communications/rcs-business-messaging/reference/rest/v1/phones.agentMessages/create)，再决定是否显示请求 ID 和订单关联值。[能力查询](https://developers.google.com/business-communications/rcs-business-messaging/guides/build/capabilities) |
| RCS 10–12 | 互通网关到 5GMC 是选定的跨网部署。 | 保留示例限定，避免理解为所有 [RBM 投递](https://developers.google.com/business-communications/rcs-business-messaging/guides/get-started/how-it-works)的必经节点。 |
| SIP 7、11、14–17 | SIP 服务器会改写 SDP 并中继 RTP，普通代理不具备这样的角色。 | 节点说明中明确合并了会话边界控制与媒体中继。参见 [RFC 3261](https://www.rfc-editor.org/rfc/rfc3261.html#section-16.6) 和 [RFC 7092](https://www.rfc-editor.org/rfc/rfc7092.html#section-3.2.1)。 |
| Email 29–33 | 文字说明投递事件独立，但动画把回执放在邮箱同步之后，容易让人误解为需要用户先收信。 | 第 29 条标记收件服务器已接收，第 33 条突出异步通知。[SES 事件定义](https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity.html) |
| IMAP 7、11、16 | 服务端声明 IMAP4rev1，后续 RECENT 与此相符。 | 已在本次演示中写明版本，保留动画。[IMAP4rev2 变化](https://www.rfc-editor.org/rfc/rfc9051.html#appendix-E) |
