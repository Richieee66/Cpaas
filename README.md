# CPaaS 通信协议实验室

用拓扑、时序和报文记录学习通信协议与 CPaaS 产品。当前课程演示中国企业经 HTTPS 提交订单短信，CPaaS 经 SMPP 直连英国运营商，英国号码在当地收信，送达结果再经 Webhook 返回企业。

## 本地运行

需要 Node.js 24.x 和 npm。仓库通过 `.nvmrc` 和 `package-lock.json` 约定运行时与依赖。

```sh
git clone https://github.com/Richieee66/Cpaas.git
cd Cpaas
npm ci
npm run dev
```

访问终端显示的本地地址，通常为 `http://localhost:3000`。学习站使用示例数据，无需配置短信通道或密钥。

```sh
npm run typecheck
npm run build
npm run preview -- 3000 --bind 127.0.0.1
```

构建输出在 `out/`。预览命令需要 Python 3。在已有开发服务的情况下，可选另一个本地端口。

## 开发与交接

1. 从 Issue 明确目标与验收，以最新的 `main` 为基础建立功能分支。
2. 安装锁定依赖，完成改动和检查。先开草稿 PR 也可以，PR 正文引用 Issue。
3. 更换设备前推送功能分支，并在 Issue 或 PR 记录分支、提交、验证、剩余事项和下一步。
4. 新设备或新 Codex 会话先读 [AGENTS.md](AGENTS.md) 和 [PROGRESS.md](docs/PROGRESS.md)，再从对应 Issue 或 PR 找到分支。用 `git fetch origin` 更新远程引用，再切换该分支。

## 文档

- [设计和交互](docs/DESIGN.md)
- [架构、模块接入和部署](docs/ARCHITECTURE.md)
- [路线图](docs/ROADMAP.md)
- [开发进度与恢复入口](docs/PROGRESS.md)
- [决策记录](docs/DECISIONS.md)
- [动画格式](ANIMATION.md)
