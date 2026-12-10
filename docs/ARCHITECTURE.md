# 项目架构

Next.js App Router、React、TypeScript、CSS 和 SVG。根路径由 `src/app/` 提供，浏览器内完成播放与搜索。Next.js 的 `output: 'export'` 输出到 `out/`。

| 文件 | 职责 |
| --- | --- |
| `src/smpp.ts` | 本地投递场景、角色、教学阶段、事件、解释及报文字段 |
| `src/animation.ts`、`src/Topology.tsx` | 场景类型、时间段、镜头、角色和报文动画 |
| `src/components/LearningWorkspace.tsx` | 主视图、进度、时间控制、时序图和说明 |
| `src/components/PacketRecords.tsx`、`LessonSearch.tsx` | 记录与播放器工具栏、搜索和跳转 |
| `src/style.css` | 主题、响应式布局与组件样式 |

## 新增协议或产品

当前播放器入口使用 SMPP 课程；以下为新增第二个模块时采用的接入约定。

1. 每门课有稳定的模块 ID、标题、分类、概览、参与角色、阶段、事件、来源与核对日期。把内容和技术字段放在独立模块文件。
2. 角色使用稳定 ID，提供面向学习者的名称、图标、位置和说明。接入现有 `Scene` 时校验事件的角色下标。
3. 阶段是教学分组。每条事件有发送方、接收方、类型、说明及可选的报文或业务字段。协议课程可展示命令、序列号和状态码，产品课程可展示请求、业务 ID、状态和回调。
4. 由同一时间轴记录事件索引和当前事件进度。播放器负责计时，其他面板由状态推导。切换课程时清理旧播放状态和检查器状态。
5. 从第二门课开始抽出模块注册与选择入口，通过数据复用界面。新增课程的验收包含事实来源、完整可播放路径、前后步进、记录一致性和窄屏查看。

## 部署

GitHub Actions 通过 Node 24 和锁定依赖验证构建。部署平台已由用户接入 Netlify；构建命令为 `npm run build`，静态发布目录为 `out`，无需运行时密钥。当前任务未执行 Netlify 发布或验证公网部署。

设备素材来源和复用范围见 [参考迁移记录](research/protocol-explorer/README.md)。
