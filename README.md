[![Flux Workbench — 让 AI 在真实硬件上验证想法。数瀚衍动 DataFlux Dynamics 的开源硬件工作台，配图为官网 AI 概念影像。](docs/media/workbench/hero.jpg)](https://www.datafluxdynamics.ltd/fluxworkbench/)

<p align="center">
  <a href="https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest"><strong>下载桌面版</strong></a>　 · 　<a href="docs/showcase.md">实验室实录</a>　 · 　<a href="docs/examples/board-handoff/README.md">离线体验</a>　 · 　<a href="CONTRIBUTING.md">参与共建</a>　 · 　<a href="README.en.md"><strong>English</strong></a>
</p>

**Flux Workbench 是[数瀚衍动](https://www.datafluxdynamics.ltd/)开源的 AI 硬件工作台。** 它让 AI 智能体读懂电路板的连线，调用调试探针验证芯片，把排障经验整理成下一位开发者和智能体可以复用的技能。

[![16 秒工作台实录。点选热成像传感器后，PA5 和 PA6 高亮。真板读回芯片标识，模拟告警改变任务顺序，最后打开 DevReady 档案。](docs/media/workbench/bench.gif)](docs/showcase.md)

<p align="center">
  <a href="https://www.bilibili.com/video/BV1LeKw6JEJk">观看完整教程 · 4 分 09 秒</a>　 · 　<a href="https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4">下载 MP4</a>　 · 　<a href="docs/tutorials/README.md">按步骤查看</a>
</p>

## 把一次排障变成 AI 技能

假设你接手一块机器人控制板。惯性传感器的时钟和数据线接在哪里？上一次导入工程时，为什么找不到数据线？

在仓库根目录运行下面一行。示例使用 Python 3.12 和自带 FTS5 的 SQLite，无需开发板、模型密钥或第三方 Python 包。

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py
```

```text
PB6 -> IMU_SCL -> DemoIMU(U2.SCL)
PB7 -> IMU_SDA -> DemoIMU(U2.SDA)
sensor-demo.flux -> 5 skills
sensor-demo-troubleshoot/SKILL.md
Check that the PB7 label matches IMU_SDA in the netlist.
```

前两行来自[示例设计文件](docs/examples/board-handoff/README.md)。最后一行是工程师写下的排查方法。工作台把它保存到板卡档案，再写进智能体的排障指南。你可以[保留生成文件，或改错一条网络名](docs/examples/board-handoff/README.md#保留一份可以检查的结果)，看看哪一步会拦住错误的交接。

## 当 AI 正在推理，调试探针掉线了

工作台用同一条队列调度设备、硬件在环测试、模型和构建任务。下面的实验只有两个执行槽。模拟告警发生时，测试和推理都在运行。

[![调度演示的设定时间。1.6 秒出现模拟告警，两个执行槽分别在 2 秒、2.2 秒交给设备任务，6 秒恢复构建和存档。](docs/media/workbench/dispatch.png)](docs/tutorials/07-kernel-scheduler.md)

已开始的调用正常结束。设备任务先拿到空出的执行槽，排队中的构建任务等到告警解除才开始。图中时间来自演示脚本的设定，描述应用层派发顺序，不代表硬实时响应指标。

[复现调度实验](docs/tutorials/07-kernel-scheduler.md) · [查看队列实现](app/main/mcp_orchestrator.ts) · [查看硬件在环测试](app/main/kernel/hil.smoke.ts)

## 从你的设备开始

| 手头的任务 | 在工作台里怎么做 | 可核对的结果 |
| --- | --- | --- |
| 接手一块新板 | [导入 CubeMX 配置和 Altium / Protel 网表](docs/tutorials/01-pcb-to-bsp.md) | 点选器件，沿高亮网络回查引脚 |
| 确认探针和芯片通信 | [查看 NUCLEO-H743ZI2 真板实录](docs/tutorials/03-real-bringup-and-bind.md) | 读回芯片标识 `0x20036450` |
| 验证固件行为 | [让 AI 起草计划](brain/flux_insight_mcp.py)，[按依赖执行测试](app/main/kernel/hil_runner.ts) | 核对步骤断言、失败日志和跳过原因 |
| 把项目交给同事 | [生成 DevReady 档案](brain/flux_brain/devready.py)和[智能体技能](brain/flux_brain/board_skillgen.py) | 查看引脚、测试历史和排障方法 |

[下载 Windows、macOS 或 Linux 桌面版](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) · [安装与源码启动](INSTALL.md) · [板卡配置](skills/boards.json) · [使用支持](SUPPORT.md)

> **首次体验请断开调试探针。** 真板流程以 Linux 为主，可能自动选择已连接设备。绑定会擦写目标 Flash 扇区，请先核对分区并备份。AI 对话与测试计划生成需配置模型。[操作前须知](INSTALL.md#连接真板前)

## 和数瀚衍动一起做硬件

[![数瀚衍动的愿景，让机器越来越快地创造人真正需要的机器。官网 AI 概念影像。](docs/media/workbench/mission.jpg)](https://www.datafluxdynamics.ltd/vision/)

我们希望机器人换一块控制板时，团队只需重新验证发生变化的部分。这也是数瀚衍动研发 [FluxPRSI](https://www.datafluxdynamics.ltd/technology/fluxprsi/) 的起点。Workbench 负责组织任务和实验，DevReady 留下下一次设计可以查证的记录。

团队还开源了电路板设计工具 [FluxPCB](https://github.com/DataFlux-Robot/fluxpcb)。[机器人参数化设计与混合现实装配](docs/showcase.md#从开发板到整机)属于公司的扩展研发，当前开源桌面版未包含这些原型。

**下一块板，由你来选。** [告诉我们板卡型号和你想验证的任务](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml)，或[贡献一个能复现的测试](CONTRIBUTING.md)。想留着下次调板时用，可以给仓库点一颗 **Star**。

本项目入选[青年开源专项基金种子计划第二批基础级项目](https://www.metax-tech.com/ndetail/12707.html)。

[数瀚衍动官网](https://www.datafluxdynamics.ltd/) · [研究](https://www.datafluxdynamics.ltd/research/) · [合作与交流](https://www.datafluxdynamics.ltd/partners/) · [安全反馈](SECURITY.md) · [MIT 许可证与 OpenWork 署名](LICENSE)
