# WhatsApp 订单通知与回复

中国商家通过 CPaaS 给英国买家发送订单 #9527 的发货通知。拓扑、时序、详情与报文流共用 src/webhook.ts 的 33 次交互。企业接口为示例，手机端只描述业务动作。

| 阶段 | 步骤 | 观察重点 |
|---|---|---|
| 注册与订阅 | 1–4 | 配置地址、核对挑战值、订阅 messages 并关联 WABA |
| 提交消息 | 5–8 | 企业取得 MSG10001，平台保存与 wamid.ABC123 的映射 |
| 状态回调 | 9–22 | sent、delivered、read 分别触发 Meta 和平台两层独立回调 |
| 接收用户消息 | 23–27 | 买家引用原消息，平台按业务号码路由 wamid.XYZ789 |
| 失败与重试 | 28–33 | 重演确认丢失，按消息 ID 去重，迟到的送达回执不覆盖已读 |

[Meta Webhook 官方说明](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview)
