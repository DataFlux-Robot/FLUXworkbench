# 剧本 04 — DevReady 资产（自描述、自包含的 .flux 活档案）

![demo](media/04-devready-asset.gif)

> ↑ DevReady 资产详情：查看板卡标识、引脚、调试历史与 .flux 文件

**操作动图** [GIF](media/04-devready-asset.gif) · 建议讲解时长约 2 分钟

## 一句话价值
> 每块调通的板子沉淀成一个 `.flux` 文件——BODY（结构/引脚/内存图）+ MIND（RTOS/工具链/踩坑记忆/官方资料）+ JOURNAL（生命记录）。档案内容取决于已导入的资料和运行记录，未导入的字段可能为空。

## 前置准备
- 已有至少一个 devready 资产（例如通过剧本 02 建档）
- studio 任意页，右栏资产面板可见

## 分镜
| # | 画面 | 操作 | 旁白（中） | 预期 |
|---|---|---|---|---|
| 1 | 右栏 DevReady 资产列表 | 点一张 devready 卡片 | "点开一个 DevReady 资产。" | 弹出资产详情弹窗 |
| 2 | 详情页多个 tab | 依次点 引脚分布 | "BODY：引脚分布、内存映射、启动模式、可用 RTOS。" | 引脚网格 + 内存区 + RTOS 行 |
| 3 | 「记忆·历史」页 | 点 | "MIND：这块板的调试记忆——libtool 缺 sudo 怎么装、jimtcl 子模块、udev 授权……都是真踩过的坑。" | 教训列表（curated + triage 溯源） |
| 4 | 「离线资料」页 | 点 | "官方资料随资产走——断网也能查 README/参考手册。" | references URL 列表 |
| 5 | 「.flux 文件」页 | 点 → copy path | "整个资产是一个 .flux 文件，可导出、可 copy path、可搬到另一台机器。" | 显示 `~/.flux/devready/<board>.flux` + 复制按钮 |
| 6 | 收尾 | — | "born in reality, perpetually real——资产不只是数据库记录，是和真芯片绑定的活档案。" | — |

## 英文字幕
- "Each brought-up board becomes a `.flux` file: BODY, MIND, JOURNAL."
- "MIND carries this board's real debugging memory — the exact traps, with fixes."
- "Cached references are available offline."

## 可复现验证

下方示例假设在默认工作区已有 NUCLEO-H743ZI2 档案。其他板卡请替换资产 ID。
```bash
brain/.venv/bin/python -c "
import sys,json; sys.path.insert(0,'brain'); from flux_brain import asset_store
d=asset_store.get_asset('devready-nucleo-h743zi2'); c=d['characterization']
print('RTOS:',[r['name'] for r in c['mind']['rtos']['available']])
print('memory lessons:',len(c['mind']['memory']),'| refs:',len(c['mind']['references']))"
```
