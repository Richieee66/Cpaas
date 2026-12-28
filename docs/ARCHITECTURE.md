# 项目架构

Vite、React、TypeScript 和 SVG。index.html 加载 src/main.tsx，浏览器完成播放和搜索。静态产物位于 dist/。

| 文件 | 职责 |
| --- | --- |
| src/lessons/protocols/、src/lessons/products/ | 各课程独立的场景、概览、阶段、事件及报文字段 |
| `src/engine/`、`src/components/Topology.tsx` | 场景类型、时间段、镜头、角色和报文动画 |
| `src/engine/usePlayback.ts` | 唯一的播放计时、进度、跳转及倍速状态 |
| `src/components/LearningWorkspace.tsx` | 工作台布局、视图选择、主题、快捷键和说明 |
| `src/components/SequenceDiagram.tsx`、`PacketInspector.tsx` | 按角色数量布局的时序图、数据驱动的报文详情 |
| `src/components/PacketRecords.tsx`、`LessonSearch.tsx` | 记录与播放器工具栏、搜索和跳转 |
| `src/styles/global.css` | 主题、响应式布局与组件样式 |
| `public/reference/protocol-explorer/` | 来自参考站的独立 Logo、设备 SVG 与本地字体；不依赖远程脚本 |

## 新增协议或产品

课程入口由 `src/lessons/index.ts` 注册，播放器对所有课程复用统一场景格式。

1. 每门课有稳定的模块 ID、标题、协议或产品分类、概览、参与角色、阶段、事件、来源与核对日期。协议课程与产品课程通过左侧分类筛选；把内容和技术字段放在独立模块文件。
2. 角色使用稳定 ID，提供面向学习者的名称、图标、位置和说明。接入现有 `Scene` 时校验事件的角色下标。
3. 阶段是教学分组。每条事件有发送方、接收方、类型、说明及可选的报文或业务字段。协议课程可展示命令、序列号和状态码，产品课程可展示请求、业务 ID、状态和回调。
4. 由同一时间轴记录事件索引和当前事件进度。播放器负责计时，其他面板由状态推导。切换课程时清理旧播放状态和检查器状态。
5. 注册课程时提供事实来源、完整可播放路径、前后步进、记录一致性和窄屏查看。

动画类型与节奏见 [动画格式](ANIMATION.md)。课程概览、示例假设、协议图例、阶段术语和详情字段由课程数据提供；界面不推断协议命令字段。

事件可用 `annotation: { label, detail? }` 配置动画圆点上方的矩形说明框。SMPP 课程默认显示报文名称，仅在关键业务与运营商动作处覆盖为简短教学说明，避免在通用拓扑中判断具体协议。

本地静态预览由 `scripts/preview.mjs` 提供，复用 Node.js 24，默认仅绑定 `127.0.0.1`。

## 部署

GitHub Actions 通过 Node 24 和锁定依赖验证构建。静态托管使用 Vite 预设，构建命令 npm run build，发布 dist/ 到站点根目录。

## 添加课程

在对应目录定义角色、阶段和事件，类型来自 src/engine/types.ts。在课程入口注册，默认使用 Topology。事件 title 与 name 默认组成报文框，特殊内容用 annotation 覆盖。DNS 通过 diagram 指定多段线路视图，与通用视图共用 camera、routes、PacketMotion 和播放时间轴。

## 邮件协议

SMTP 和 IMAP 作为两门独立课程注册。MailTopology 用本地 iframe 隔离增强版 SVG 和样式，仅挂载网络图。public/reference/mail/bridge.js 将原始时间轴的报文状态映射到 usePlayback；播放邮件课程期间 React 计时器停用。切换时序图时保留画布，切换课程时释放播放器。

src/lessons/protocols/mail-data.json 保存从同一版本导出的中文阶段、报文摘要和字段。mail.ts 按顺序配对 smtp.ts 和 imap.ts 中的交互说明。升级原版时同时校对动画事件与报文行，镜头、节点提示不占序号。

Email 产品使用通用 Topology、networkFrame 和 PacketMotion，MailDevices 提供邮件设备。画布按网络整体边界取景，报文不改变镜头。收件箱状态按当前事件计算，支持回退。独立邮件协议播放器通过 bridge.js 读取统一协议色表。
