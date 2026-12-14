# 剧本 03 — 真板调通 + 芯片烙印（六阶段黄金路径）

> **真板写入提示**
>
> 开始任务前先核对板卡型号、存储布局和备份。真板验证可能暂停或复位设备，验证成功后会尝试绑定。绑定会擦除目标 Flash 扇区，并写入 32 字节标识。如果固件或数据占用同一扇区，就可能丢失。只看演示时请断开探针，或使用[离线示例](../examples/board-handoff/README.md)。

![demo](media/03-real-bringup-and-bind.gif)

> ↑ 六阶段黄金路径（真板 H743 自动录制）：识别→入库→计划→验证(IDCODE)→沉淀→烙印，全绿

**操作动图** [GIF](media/03-real-bringup-and-bind.gif) · 建议讲解时长约 3 分钟

## 一句话价值
> 一个按钮，六个阶段：识别→入库→计划→验证→沉淀→烙印。最后一步把资产指纹写进真芯片的 Flash——资产和硅片双向绑定，断电不丢。

## 前置准备
- NUCLEO-H743ZI2 接上，已在真实页授权过 USB（🔓授权，输系统密码）
- 装了 openocd；studio 停在「📦 资产 → 调通」子页

## 分镜
| # | 画面 | 操作 | 旁白（中） | 预期 |
|---|---|---|---|---|
| 1 | 调通页一个按钮 | — | "检测到匹配的板卡与 OpenOCD 后，工作台可以自动选用真板模式。" | 「▶ 开始任务」+ 一行"自动识别已连接的板卡" |
| 2 | ▶ 开始任务 | 点击 | "点开始。" | 底部 🎯自动选定: NUCLEO-H743ZI2 · real |
| 3 | 六盏阶段灯 | 看灯依次亮 | "识别、入库、计划、验证……" | 五盏灯依次转绿，进行中显 ⏳秒表 |
| 4 | 验证阶段 | — | "验证是真读芯片——读到 IDCODE 0x20036450，设备号 0x450，正是 STM32H743。" | verify 灯绿，detail 显 IDCODE |
| 5 | 第六盏「烙印」 | 看它亮 | "第六阶段是烙印——把 DevReady 记录写进真芯片的 Flash。" | bind 灯绿，detail 显 `UID … @ 0x080e0000` |
| 6 | 结果卡 | — | "这里要分别看验证和绑定的结果。档案就绪时，也要检查绑定是否成功。" | ✓ DevReady 卡片 |

## 英文字幕
- "Workbench can select a real target when it detects a matching board and OpenOCD."
- "Verify reads the live silicon: IDCODE 0x20036450, device 0x450 — that's an STM32H743."
- "The 6th phase, Bind, writes the DevReady record into the chip's Flash. Asset and silicon, bound until the flash region is erased."

## 可复现验证

下方核对芯片标识的命令可能暂停或复位目标。它不执行绑定。
```bash
brain/.venv/bin/python -c "
import sys; sys.path.insert(0,'brain'); from flux_brain import chip_bind
print(chip_bind.verify_chip_live('nucleo-h743zi2','skills/boards.json'))"
# 期望 ok=True, idcode 0x20036450, device_id 0x450
```

## 真实数据锚点
- IDCODE `0x20036450`，device_id `0x450`（STM32H743）
- Flash 记录地址 `0x080E0000`（仅为录制时的配置，不能据此推定其他固件或板卡的该扇区空闲）
- 记录 = `FLUX` 魔数 + 资产指纹 `8471f459…` + 芯片 UID + `DE7EAD15` 标记
