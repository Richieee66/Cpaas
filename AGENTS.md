# Cpaas 开发指引

## 接手

1. 阅读 [README](README.md) 和 [当前进度](docs/PROGRESS.md)，确认当前分支、工作区修改和相关 Issue 或 PR。
2. 按任务查阅 [设计规范](docs/DESIGN.md)、[架构](docs/ARCHITECTURE.md) 和 [决策记录](docs/DECISIONS.md)。GitHub 上的 Issue、PR 和代码是交接依据。
3. 用 Node.js 24.x 和 `npm ci` 安装锁定依赖。先确认现有行为与任务验收标准。

## 修改与验证

- 新增或修改协议及产品动画时，遵循 [设计规范](docs/DESIGN.md) 与 [动画规范](docs/ANIMATION.md) 的增强版构图和镜头规则，优先复用公共引擎。检查总览、播放、回退及完成画面。

- 让单条时间轴驱动拓扑、时序、说明与报文。新增协议或产品优先使用独立课程数据，复用播放器。
- 保持既有 SMPP 英国本地投递示例与蓝白工作台。2026-12-10 用户授权参照 Protocol Explorer 的桌面设计并复用其部分 Logo、字体与设备 SVG，素材保留来源记录。涉及线路、数据或交互决策时同步更新对应文档。
- 示例采用虚构的业务数据。环境文件、密钥、Token、真实号码和客户资料不得提交，部署所需凭据使用托管平台的环境变量设置。
- 运行 `npm ci`、`npm run typecheck`、`npm run build`。交互改动至少验证播放、暂停、单步、回退、视图切换、报文检查和手机宽度。
- 只对任务范围内的改动开分支和 PR，引用 Issue，并记录可复现的测试结果。合并遵循仓库审查要求。

## 换设备与恢复开发

在 Issue 或草稿 PR 写明目标、分支、当前提交、已通过的检查、阻塞和下一步。推送功能分支，确认远程包含交接提交。跨任务的长期结论写入决策文档；只影响当前分支的细节保留在 PR。新设备按 [README](README.md) 恢复，核对远程分支与交接提交后继续。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## 长期工作流与自然语言快捷指令

跨设备开发的长期规范见 [docs/WORKFLOW.md](docs/WORKFLOW.md)。新 Codex 会话接手时必须读取该文档，并与上面的既有项目规范一起执行。

- “初始化项目”：执行项目初始化流程。
- “同步项目”：执行开发前同步流程。
- “开始开发”：恢复项目上下文；没有具体需求时等待开发需求。
- “保存项目”：执行保存与交接流程，检查后 Commit、Push 并验证远程同步。
- “发布版本”：准备 PR、检查 CI，等待用户明确确认后才 Merge。

每次执行先检查 Git 状态，保留未提交修改，禁止强推和提交敏感信息。日常开发不自动提交；“保存项目”授权范围内的提交与推送，“发布版本”不替代最终合并确认。工作流文件通过仓库提交、推送与 PR 同步到其他电脑，不能把本地保存描述为已同步到 GitHub。
