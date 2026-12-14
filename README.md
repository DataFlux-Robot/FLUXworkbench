# Flux Workbench

**面向嵌入式与机器人开发的开源 AI 硬件工作台**

An open-source AI workbench for embedded systems and robotics.

[项目演示](docs/showcase.md) · [下载安装](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) · [无硬件示例](docs/examples/board-handoff/README.md) · [参与开发](CONTRIBUTING.md) · [English](README.en.md) · [MIT](LICENSE)

**一块板调通之后，下一位工程师能接着做什么？** 打开 Flux Workbench，就能查到传感器接在哪个引脚、上次测试通过了哪些步骤、遇到同样的故障时该先查哪里。

[数瀚衍动（DataFlux Dynamics）](https://www.datafluxdynamics.ltd/fluxworkbench/)开发了这套桌面工作台，把电路设计文件、调试探针和测试记录放进同一条工作流。你可以让 AI 助手引导操作，将结果保存为可读的 DevReady 板卡档案，交给同事或下一个 AI 智能体复用。

[![Flux Workbench 工作台实录，依次展示设备识别、真板验证、连线查询、任务调度与板卡档案](docs/media/hero-montage.gif)](docs/showcase.md)

[观看 4 分 09 秒中文教程](https://www.bilibili.com/video/BV1LeKw6JEJk) · [下载 MP4](https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4) · [按功能看动图](docs/tutorials/README.md)

本项目入选[青年开源专项基金种子计划第二批基础级项目](https://www.metax-tech.com/ndetail/12707.html)。

## 从哪一步开始？

| 你手头有什么 | 可以先做什么 | 能看到什么 |
| --- | --- | --- |
| 只有电脑 | [运行离线交接示例](docs/examples/board-handoff/README.md) | 从两份示例文件读出传感器连线，保存并读回一条排查经验 |
| 一份电路板工程 | [导入 CubeMX 配置和 Altium/Protel 网表](docs/tutorials/01-pcb-to-bsp.md) | 查找微控制器、外设和引脚，点选器件查看关联网络 |
| 一块支持的开发板 | [识别调试探针](docs/tutorials/02-device-onboard.md)，[查看真板验证过程](docs/tutorials/03-real-bringup-and-bind.md) | 检查芯片标识、任务步骤和验证结果 |
| 一项测试任务 | [查看硬件在环测试计划](examples/hil/gpio_smoke.json) | 按依赖关系运行步骤，记录断言结果、失败项和跳过项 |
| 一次需要交接的调试 | [打开 DevReady 档案](docs/tutorials/04-devready-asset.md) | 查看引脚、工程资料、排查经验和已有测试历史 |

> **首次体验建议断开调试探针。** 真板模式可以自动选择已连接的设备。绑定阶段会擦写目标 Flash 扇区，操作前请核对存储布局并备份数据。详见[安装与真板注意事项](INSTALL.md)。

## AI、硬件和测试如何协作？

**用工程数据回答问题。** [小 Flux 助手](docs/tutorials/05-desk-pet-guided.md)可以把自然语言请求匹配到已有流程，逐步高亮控件。配置模型后，AI 还可以检索板卡资料、生成测试计划、分析失败日志。设计文件由[解析器](brain/flux_brain/pcb_ingest.py)读取，测试结果由[执行器](app/main/kernel/hil_runner.ts)记录。

**让设备任务优先。** [OpenOCD 设备代理](app/main/kernel/agents/openocd.ts)连接调试工具。工作台按告警、设备、硬件在环、AI 与构建、后台任务五档优先级组织任务。演示中，模拟探针失联后，低优先级调用留在队列里，空出的执行槽优先交给设备任务。告警解除后，队列恢复。

[![模拟探针失联时，排队中的低优先级调用暂停，设备任务优先获得空闲槽位](docs/tutorials/media/07-kernel-scheduler.gif)](docs/tutorials/07-kernel-scheduler.md)

这是应用层调度。已在执行的调用会继续运行。可查看[队列实现](app/main/mcp_orchestrator.ts)和[演示步骤](docs/tutorials/07-kernel-scheduler.md)。

**把排查经验带到下次。** [DevReady](brain/flux_brain/devready.py) 将板卡信息、调试经验与任务历史写入 JSON 格式的 `.flux` 文件。例如，新同事可以先查看某条 I²C 总线的引脚和上次的排查记录，再决定哪些连线需要实测。分享档案前，请移除设备标识、内部路径和私有资料。

## 安装与开发

[桌面版](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest)支持 Windows x64、macOS Apple Silicon 和 Linux x86-64。安装包内含 Python 运行时。完整真板流程以 Linux 为主，板卡适配范围请查阅[配置清单](skills/boards.json)。使用 AI 功能需另行配置模型。

- [安装、首次体验与源码启动](INSTALL.md)
- [无硬件示例与预期输出](docs/examples/board-handoff/README.md)
- [开发者指南与验证方法](CONTRIBUTING.md) · [技术支持](SUPPORT.md) · [安全问题](SECURITY.md)

## 和数瀚衍动一起做硬件

在数瀚衍动的 [FluxPRSI 研发体系](https://www.datafluxdynamics.ltd/technology/fluxprsi/)中，Workbench 连接需求、实验和验收记录。团队也在探索从机器人参数化设计到混合现实装配的协作方式。[查看研发方向与公开范围](docs/showcase.md#数瀚衍动的机器人研发)。

欢迎带来一份可公开的板卡配置、一次可复现的失败测试，或一段实验课教程。可以从[提交板卡适配需求](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml)或[贡献指南](CONTRIBUTING.md)开始。

本仓库采用 [MIT 许可证](LICENSE)，部分代码源自 OpenWork，原作者署名保留在许可证中。
