# CPaaS 通信协议实验室

用拓扑、时序和报文记录学习通信协议与 CPaaS 产品。SMPP 课程演示中国企业经 HTTPS 提交订单短信，CPaaS 经 SMPP 直连英国运营商，英国号码在当地收信，送达结果再经 Webhook 返回企业。[Webhook 课程](docs/WHATSAPP-WEBHOOK.md) 以 WhatsApp 消息为例，演示地址验证、事件触发、推送确认和超时重试。

CMPP 2.0、SGIP 1.2 与 SMGP 3.0 课程以虚构业务通知为例，从企业系统经 HTTPS 提交请求开始，演示平台到运营商网关的协议交互、投递报告和用户上行；各协议使用独立报文数据并复用同一动画播放器。SGIP 对应中国联通短信网关，SMGP 对应中国电信短信网关。

## 本地运行

Windows 安装 Node.js 24 后，双击根目录的「双击预览.bat」。首次运行会安装依赖，随后自动打开浏览器。保留窗口即可刷新预览，按 Ctrl+C 停止。3000 端口已占用时以 Vite 显示的地址为准。

需要 Node.js 24.x 和 npm。仓库通过 `.nvmrc` 和 `package-lock.json` 约定运行时与依赖。

```sh
git clone https://github.com/Richieee66/Cpaas.git
cd Cpaas
npm ci
npm run dev
```

访问终端显示的本地地址，通常为 `http://localhost:3000`。学习站使用示例数据，无需配置短信通道或密钥。

Windows PowerShell 如果提示禁止运行 `npm.ps1`，将上述命令中的 `npm` 替换成 `npm.cmd`，无需修改系统执行策略。

```sh
npm run typecheck
npm run build
npm run preview -- 3000 --bind 127.0.0.1
```

构建输出在 `dist/`。预览使用项目自带的 Node.js 静态服务器，无需安装 Python。在已有开发服务的情况下，可选另一个本地端口。

## 开发与交接

开发与跨设备交接流程见 [AGENTS.md](AGENTS.md)，当前状态和恢复入口见 [PROGRESS.md](docs/PROGRESS.md)。新设备先用 `git fetch origin` 更新远程引用，再核对任务分支与交接提交。

## 文档

- [设计和交互](docs/DESIGN.md)
- [架构、模块接入和部署](docs/ARCHITECTURE.md)
- [路线图](docs/ROADMAP.md)
- [开发进度与恢复入口](docs/PROGRESS.md)
- [跨设备工作流与快捷指令](docs/WORKFLOW.md)
- [决策记录](docs/DECISIONS.md)
- [动画格式](docs/ANIMATION.md)
