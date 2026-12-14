# Flux Workbench 操作演示

[首页](../../README.md) · [四个实验案例](../showcase.md) · [无硬件示例](../examples/board-handoff/README.md) · [完整视频](https://www.bilibili.com/video/BV1LeKw6JEJk) · [下载 MP4](https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4)

## 在 4 分 09 秒的教程中找片段

下表给出片段内的参考时间。每个动图都可以独立打开。

| 视频位置 | 功能与步骤 | 重点观察 | 画面 |
| --- | --- | --- | --- |
| 00:44 | [安装桌面版](06-install.md) | 按操作系统选择安装包 | [安装说明](../../INSTALL.md) |
| 01:28 | [识别开发板](02-device-onboard.md) | 探针、芯片和寄存器资料 | [动图](media/02-device-onboard.gif) |
| 01:50 | [真板验证与绑定](03-real-bringup-and-bind.md) | 区分芯片标识验证和 Flash 写入 | [动图](media/03-real-bringup-and-bind.gif) |
| 02:33 | [从 PCB 工程提取板级信息](01-pcb-to-bsp.md) | 点选传感器，查看关联引脚 | [动图](media/01-pcb-to-bsp.gif) |
| 02:55 | [任务优先级调度](07-kernel-scheduler.md) | 模拟告警时哪些任务在运行，哪些还在等 | [动图](media/07-kernel-scheduler.gif) |
| 03:16 | [查看 DevReady 档案](04-devready-asset.md) | 查找引脚、调试记忆和文件路径 | [动图](media/04-devready-asset.gif) |
| 03:38 | [向小 Flux 提问](05-desk-pet-guided.md) | 让助手高亮下一步操作 | [动图](media/05-desk-pet-guided.gif) |

## 不接硬件也能体验

在桌面版的内核调度器中选择「运行抢占演示」。工作台会模拟探针失联，在真实任务队列中展示暂停派发和恢复的过程。你也可以用 Python 运行[板卡交接示例](../examples/board-handoff/README.md)，无需配置模型。

![模拟告警期间设备任务优先获派](media/07-kernel-scheduler.gif)

## 录制与复现

动图来自 Electron 应用。可查看[录制脚本](../../scripts/record-demos.mjs)、[电路板导入脚本](../../scripts/record-pcb-demo.mjs)与[录制约定](RECORDING.md)。真板验证涉及设备复位和 Flash 擦写。演示前请阅读[硬件注意事项](../../INSTALL.md)，公开录屏前请遮挡密钥、序列号和内部工程信息。
