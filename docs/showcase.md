[![Flux Workbench 实验室实录，四个看得见结果的硬件实验。封面为数瀚衍动官网概念图。](media/workbench/bench.jpg)](../README.md)

<p align="center">
  <a href="../README.md">项目首页</a>　 · 　<a href="https://www.bilibili.com/video/BV1LeKw6JEJk">中文演示 · 4 分 09 秒</a>　 · 　<a href="https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest">下载体验</a>　 · 　<a href="showcase.en.md">English</a>
</p>

**一块板交给 AI 调试，怎么判断它做对了？** 先看设计文件给出的连线，再看设备读回的值，最后检查失败能否被识别、经验能否留给下一次。这四个独立实验分别使用公开工程、真实开发板、模拟设备和合成输入。

## 01　传感器到底接在哪里？

在 Vigilator 工程里点选热成像传感器 **MLX90640**，连接图会突出显示 **PA5 和 PA6**。这些引脚来自 CubeMX 配置与网表的匹配。工程师可以回到原理图，逐条核对。

[![点选 MLX90640 后，图中同时高亮 PA5 和 PA6。](tutorials/media/01-pcb-to-bsp.gif)](tutorials/01-pcb-to-bsp.md)

[查看导入步骤](tutorials/01-pcb-to-bsp.md) · [查看解析器](../brain/flux_brain/pcb_ingest.py)

## 02　芯片真的回应了吗？

这段 **NUCLEO-H743ZI2 真板录屏**中，调试探针读到了 `0x20036450`。这个值能证明当时可以读取芯片标识。要判断固件功能是否正常，还需要一项能失败的测试。

[![工作台真实操作片段，第二段展示 NUCLEO-H743ZI2 的芯片标识。第三段是独立的模拟告警。](media/workbench/bench.gif)](tutorials/03-real-bringup-and-bind.md)

[查看原始录屏](tutorials/03-real-bringup-and-bind.md) · [OpenOCD 设备代理](../app/main/kernel/agents/openocd.ts) · [真板操作须知](../INSTALL.md#连接真板前)

> 真板流程可能自动选择设备、暂停或复位芯片，绑定阶段会擦写 Flash 扇区。首次体验请断开探针。

## 03　同一项测试能识别故障吗？

把同一份 [GPIO 测试计划](../examples/hil/gpio_smoke.json)交给两个模拟场景。执行器两次读取 GPIO 输出寄存器，间隔 200 毫秒，然后由 `toggle` 断言比较两次读数。

| 模拟输入 | 执行器返回 | 结果解读 |
| --- | --- | --- |
| [正常场景](../spike/mock-scenarios/stm32f103_default.json) | `PASS` | 两次读数不同 |
| [故障场景](../spike/mock-scenarios/stm32f103_fault.json) | `FAIL · toggle` | 两次读数相同，执行器定位到失败步骤 |

[测试脚本](../app/main/kernel/hil.smoke.ts)要求这两种结果同时成立。模拟后端验证了断言逻辑，LED 在真板上是否闪烁仍需实测。

<details>
<summary><strong>再试一次模拟探针失联，观察两个执行槽</strong></summary>

打开桌面版的「内核调度器」，选择「运行抢占演示」。模拟告警期间，已在运行的测试与推理继续完成。空出的执行槽优先交给设备任务，构建任务要等到告警解除。

![演示脚本设定的调度顺序。橙色线标出告警，绿色线标出恢复。](media/workbench/dispatch.png)

[复现步骤和动图](tutorials/07-kernel-scheduler.md) · [事件脚本](../app/main/index.ts) · [任务队列](../app/main/mcp_orchestrator.ts)

</details>

## 04　下一位智能体还记得这次修复吗？

最后一项实验只需 Python。输入两份合成设计文件，保存一条关于 PB7 的手写提示，再检查生成的 `sensor-demo-troubleshoot/SKILL.md` 是否包含同一条提示。

[![合成设计中，PB6 和 PB7 分别经时钟与数据网络接到 U2。](media/workbench/nets.png)](examples/board-handoff/README.md)

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py
```

[从零运行并保留输出](examples/board-handoff/README.md) · [DevReady 板卡档案](tutorials/04-devready-asset.md) · [技能生成逻辑](../brain/flux_brain/board_skillgen.py)

## 从开发板到整机

在数瀚衍动的 [FluxPRSI](https://www.datafluxdynamics.ltd/technology/fluxprsi/) 研发体系中，Workbench 组织任务与验收，DevReady 保留板卡配置、测试记录和排障经验。更换控制板之后，哪些设计可以复用、哪些实验必须重跑，团队就有依据可查。

- **开放项目**　[Flux Workbench](../README.md) 用于设备调试与验证。[FluxPCB](https://github.com/DataFlux-Robot/fluxpcb) 用于电路板设计与验证，两者可独立使用。
- **公司研发**　FluxCADStudio 探索参数化机器人设计。混合现实工坊可按真实比例预览和拆装 Kestrel-T3 三足机器人。团队还在用 [PRSI Seed](https://www.datafluxdynamics.ltd/technology/prsi-seed/) 研究装配与测量。这些原型未包含在开源桌面版内。

[![数瀚衍动愿景，机器帮助人创造下一台机器。官网 AI 概念影像。](media/workbench/mission.jpg)](https://www.datafluxdynamics.ltd/vision/)

[提交你的板卡案例](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml) · [参与贡献](../CONTRIBUTING.md) · [联系团队](https://www.datafluxdynamics.ltd/partners/) · [全部演示](tutorials/README.md)
