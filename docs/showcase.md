# Flux Workbench 现场演示

<img src="media/dataflux.svg" alt="数瀚衍动" width="44" align="left">

**数瀚衍动 · DataFlux Dynamics**

[项目主页](https://www.datafluxdynamics.ltd/fluxworkbench/) · [开源代码](../README.md) · [下载桌面版](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) · [参与共建](../CONTRIBUTING.md)

**一块机器人控制板，换人后还要从头调吗？** 以下三个片段分别演示如何查连线、确认芯片身份和交接调试经验。它们来自不同示例工程，可独立查看。

[播放中文教程](https://www.bilibili.com/video/BV1LeKw6JEJk) · [下载完整视频，4 分 09 秒](https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4) · [无需硬件，自己试一次](examples/board-handoff/README.md)

## 1. 传感器接在哪两个引脚上？

打开一份陌生的电路板工程，先点选热成像传感器 MLX90640。连接图会高亮 PA5 和 PA6。工作台把 CubeMX 配置中的引脚功能与网表中的器件关联起来，工程师可以沿着连线回查设计。

[![点选传感器后高亮两条连接线](tutorials/media/01-pcb-to-bsp.gif)](tutorials/01-pcb-to-bsp.md)

[查看导入步骤](tutorials/01-pcb-to-bsp.md) · [查看解析器](../brain/flux_brain/pcb_ingest.py)

## 2. 接入的真板能读到什么？

这段录屏使用 NUCLEO-H743ZI2 开发板。工作台通过调试探针读取芯片标识，验证步骤显示 `0x20036450`。它说明这次探针通信能读到目标标识。固件功能还要通过单独的测试来验证。

[![NUCLEO-H743ZI2 的任务记录，展示芯片验证与档案绑定](tutorials/media/03-real-bringup-and-bind.gif)](tutorials/03-real-bringup-and-bind.md)

现场可直接播放录屏。若要复现真板流程，请先查看[绑定阶段的 Flash 擦写说明](tutorials/03-real-bringup-and-bind.md)。

## 3. 下一位开发者拿到什么？

打开 DevReady 档案，先查引脚分布，再读调试记录。团队可以把遇到的症状和有效修复方法一起保存。下次改版时，接手的人可以据此决定哪些配置可沿用、哪些测试要重跑。

[![DevReady 的引脚、调试经验与档案视图](tutorials/media/04-devready-asset.gif)](tutorials/04-devready-asset.md)

[查看档案结构](tutorials/04-devready-asset.md) · [用两份合成设计文件复现交接](examples/board-handoff/README.md)

## AI 和硬件如何协作？

[小 Flux](tutorials/05-desk-pet-guided.md)根据自然语言请求引导用户操作。工作台也可以调用模型生成测试计划、分析日志。设备告警发生时，[调度器](tutorials/07-kernel-scheduler.md)会让排队中的低优先级任务等待，优先把空闲槽位交给设备调用。

## 数瀚衍动的机器人研发

数瀚衍动希望让每次硬件研发都为下一次设计留下可复用的成果。在 [FluxPRSI](https://www.datafluxdynamics.ltd/technology/fluxprsi/) 体系里，Workbench 用来表达需求、组织实验、记录验收结果。开源桌面版从开发板这一环做起。

同一团队还开源了 [FluxPCB](https://github.com/DataFlux-Robot/fluxpcb)，用于电路板设计和验证。两个项目可以独立使用。

团队也在用 **FluxCADStudio** 探索参数化机器人设计，用 **Flux Workbench MR** 在混合现实中按真实比例预览、拆装 Kestrel‑T3 三足机器人。两者属于扩展研发，当前桌面版安装包和本仓库均未包含这些原型。

我们希望和高校实验室、板卡厂商、机器人团队一起整理可复现的硬件案例。欢迎[提交一块希望适配的板卡](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml)，或通过[数瀚衍动官网](https://www.datafluxdynamics.ltd/contact/)交流合作。

[返回项目首页](../README.md) · [全部演示](tutorials/README.md) · [青年开源专项基金种子计划第二批入选名单](https://www.metax-tech.com/ndetail/12707.html)
