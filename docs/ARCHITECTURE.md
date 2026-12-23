# 项目架构

Next.js App Router、React、TypeScript、CSS 和 SVG。根路径由 `src/app/` 提供，浏览器内完成播放与搜索。Next.js 的 `output: 'export'` 输出到 `out/`。

| 文件 | 职责 |
| --- | --- |
| `src/smpp.ts`、`src/cmpp.ts`、`src/sgip.ts`、`src/smgp.ts`、`src/webhook.ts` | 各课程独立的场景、概览、阶段、事件及报文字段 |
| `src/animation.ts`、`src/Topology.tsx` | 场景类型、时间段、镜头、角色和报文动画 |
| `src/hooks/usePlayback.ts` | 唯一的播放计时、进度、跳转及倍速状态 |
| `src/components/LearningWorkspace.tsx` | 工作台布局、视图选择、主题、快捷键和说明 |
| `src/components/SequenceDiagram.tsx`、`PacketInspector.tsx` | 按角色数量布局的时序图、数据驱动的报文详情 |
| `src/components/PacketRecords.tsx`、`LessonSearch.tsx` | 记录与播放器工具栏、搜索和跳转 |
| `src/style.css` | 主题、响应式布局与组件样式 |
| `public/reference/protocol-explorer/` | 来自参考站的独立 Logo、设备 SVG 与本地字体；不依赖远程脚本 |

## 新增协议或产品

课程入口由 `src/courses.ts` 注册，播放器对所有课程复用统一场景格式。

1. 每门课有稳定的模块 ID、标题、协议或产品分类、概览、参与角色、阶段、事件、来源与核对日期。协议课程与产品课程通过左侧分类筛选；把内容和技术字段放在独立模块文件。
2. 角色使用稳定 ID，提供面向学习者的名称、图标、位置和说明。接入现有 `Scene` 时校验事件的角色下标。
3. 阶段是教学分组。每条事件有发送方、接收方、类型、说明及可选的报文或业务字段。协议课程可展示命令、序列号和状态码，产品课程可展示请求、业务 ID、状态和回调。
4. 由同一时间轴记录事件索引和当前事件进度。播放器负责计时，其他面板由状态推导。切换课程时清理旧播放状态和检查器状态。
5. 注册课程时提供事实来源、完整可播放路径、前后步进、记录一致性和窄屏查看。

动画类型与节奏见 [动画格式](ANIMATION.md)。课程概览、示例假设、协议图例、阶段术语和详情字段由课程数据提供；界面不推断协议命令字段。

事件可用 `annotation: { label, detail? }` 配置动画圆点上方的矩形说明框。SMPP 课程默认显示报文名称，仅在关键业务与运营商动作处覆盖为简短教学说明，避免在通用拓扑中判断具体协议。

本地静态预览由 `scripts/preview.mjs` 提供，复用 Node.js 24，默认仅绑定 `127.0.0.1`。

## 部署

GitHub Actions 通过 Node 24 和锁定依赖验证构建。现有应用可在 Vercel 选用 Next.js 框架预设、仓库根目录和 Node.js 24.x，以 `main` 为生产分支，让 PR 生成预览。优先用默认 Next.js 构建识别静态导出，再用首个 Vercel 预览验证路由、资源加载与目标设备的可达性。当前版本无运行时环境变量要求。GitHub 授权、Vercel 项目连接和实际预览均需完成后再记入进度。
