# 项目架构

Vite、React、TypeScript 和 SVG。index.html 加载 src/main.tsx，浏览器完成播放和搜索。静态产物位于 dist/。

| 文件 | 职责 |
| --- | --- |
| src/lessons/protocols/、src/lessons/products/ | 各课程独立的场景、概览、阶段、事件及报文字段 |
| `src/engine/`、`src/components/Topology.tsx` | 场景类型、时间段、镜头、角色和报文动画 |
| `src/engine/usePlayback.ts` | React 播放状态订阅、场景时长与倍速设置 |
| `src/components/LearningWorkspace.tsx` | 工作台布局、课程选择、主题、快捷键和播放控制 |
| WorkspaceHeader.tsx | 搜索入口、视图按钮、主题切换和快捷键提示 |
| CourseSidebar.tsx | 课程分类、学习阶段、完成标记与学习路径 |
| StageDetails.tsx | 课程概览、阶段说明、状态追踪与报文详情入口 |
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

在对应目录定义角色、阶段和事件，类型来自 src/engine/types.ts。在课程入口注册，默认的 diagram 值为 scene，由工作台选择 Topology。事件 title 与 name 默认组成报文框，特殊内容用 annotation 覆盖。DNS 在 scene.layout 指定 dns，事件用 via 定义中间点。Topology 选择 DNS 布局，与普通场景共用 camera、routes、PacketMotion 和播放时间轴。

## 统一播放器

所有课程通过 src/engine/player.ts 处理连续播放、按阶段播放、暂停、回退与重播。clock.ts 合并并行补间，每帧只读取一次时间。切换课程或跳转时，旧动作的取消标记阻止过期回调继续更新。

通用课程由 sceneTrack 计算入场、传输和侧标时长。SMTP、IMAP、SIP 使用 referenceTrack 将增强版的 focus、show、packet、note 排成同一接口的动作序列。只有 packet 占用报文序号。绑定时核对报文数量和阶段归属。

ReferenceScene 按需加载 src/reference 中的增强版 SVG 绘制代码，用 Shadow DOM 隔离样式。切换时序图时保留画布，离开课程时释放观察器。绘制模块加载前，控制器分别保留连续播放和指定阶段的意图。

src/lessons/protocols/mail-data.json 保存从同一版本导出的中文阶段、报文摘要和字段。mail.ts 按顺序配对 smtp.ts 和 imap.ts 中的交互说明。升级原版时同时校对动画事件与报文行，镜头、节点提示不占序号。

Email 产品使用通用 Topology、networkFrame 和 PacketMotion，MailDevices 提供邮件设备。画布按网络整体边界取景，报文不改变镜头。收件箱状态按当前事件计算，支持回退。ReferenceScene 读取统一协议色表。

## 播放与搜索的更新范围

通用拓扑按场景缓存静态线路和设备信息。播放进度驱动动态部分。搜索索引在课程加载时生成，结果列表仅在弹窗打开期间挂载。工作台快捷键监听器只在挂载时注册，事件触发时读取当前课程和进度。

报文流、详情与检查器优先显示事件的 protocol，缺省时使用 layer。图例按实际 layer 去重，保留课程指定的顺序，再按首次出现顺序补齐遗漏项。
