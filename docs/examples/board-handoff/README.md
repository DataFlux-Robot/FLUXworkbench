# 把一块板的排障经验交给下一个 AI 助手

[项目首页](../../../README.md) · [实验室实录](../../showcase.md) · [English](README.en.md)

你的同事给了一份传感器工程和一条提示，“查不到数据线时，先看 PB7 的标签”。这个例子用工作台的实际解析器找出两条连线，再检查同一条提示是否出现在板卡档案和 AI 助手的排障指南里。

![合成教学工程。STM32F103C8T6 的 PB6 经 IMU_SCL 接到 U2 的 SCL，PB7 经 IMU_SDA 接到 U2 的 SDA。](../../media/workbench/nets.png)

## 运行示例

准备带 SQLite FTS5 的 Python 3.12。已有源码时，只需要最后一条命令。计算和文件读写均在本机完成，无需安装第三方包、桌面应用或模型，也不会连接 USB 设备。

```bash
git clone --depth 1 https://github.com/DataFlux-Robot/FLUXworkbench.git
cd FLUXworkbench
python3 -X utf8 docs/examples/board-handoff/demo.py
```

Windows 可将命令开头的 `python3` 换成 `py -3.12`。示例默认使用临时工作区，退出时清理，不改动你的板卡库。

```text
PB6 -> IMU_SCL -> DemoIMU(U2.SCL)
PB7 -> IMU_SDA -> DemoIMU(U2.SDA)
sensor-demo.flux -> 5 skills
sensor-demo-troubleshoot/SKILL.md
Check that the PB7 label matches IMU_SDA in the netlist.
```

## 保留一份可以检查的结果

指定一个尚不存在的目录，保存这次运行生成的文件。

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py --out handoff
```

| 打开哪个文件 | 可以核对什么 |
| --- | --- |
| [sensor.ioc](sensor.ioc) 与 [sensor.NET](sensor.NET) | 引脚功能、网络名，以及传感器 U2 的两个连接点 |
| `handoff/sensor-demo.flux` | 在 JSON 的 `characterization.body.pinmap.pins` 和 `characterization.mind.memory` 查看引脚与人工写入的经验 |
| `handoff/skills/skills.json` | 五份指南的名称和路径，分别对应导航、设备接入、需求澄清、构建、排障 |
| `handoff/skills/sensor-demo-troubleshoot/SKILL.md` | 搜索 `IMU_SDA`，确认手写提示已传给排障指南 |

这些指南由模板生成。示例只保存供审阅的文件，不会把它们安装到任何智能体。教学输入是合成片段，不能据此接线、烧录或配置设备权限。

## 试着让交接失败

在仓库根目录新建 `broken` 目录，把 [sensor.ioc](sensor.ioc) 和 [sensor.NET](sensor.NET) 复制进去。只把副本中的 `NODENAME IMU_SDA` 改成 `NODENAME UNRELATED`，然后运行下面的命令。

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py --design broken
```

这一次，数据线无法对应到预期的 PB7，示例会显示 `Wiring mismatch` 并以非零状态退出。恢复原网络名再运行，即可对照前后结果。

这个检查只适用于图中的两条指定连线。现有解析器支持近似匹配，缺失标签时可能把相似网络误配给同一引脚。实际工程请对照原理图复核，电气连接与固件行为还需另行实测。

[示例源码](demo.py) · [连线解析](../../../brain/flux_brain/pcb_ingest.py) · [生成板卡档案](../../../brain/flux_brain/devready.py) · [生成技能](../../../brain/flux_brain/board_skillgen.py) · [回归测试](../../../evals/flows/board-handoff.flow.mjs)
