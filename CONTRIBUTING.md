# 参与 Flux Workbench · Contributing

第一次贡献可以很小。描述一块你在用的板卡，给出能复现的最小输入，或者告诉我们哪一步没得到预期结果，都能帮助下一位开发者。

| 贡献方向 | 可以从哪里开始 | 建议附带的证据 |
| --- | --- | --- |
| 开发板适配 | [提交适配需求](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml) · [已有配置](skills/boards.json) | 板卡版本、芯片、探针类型、可公开的资料和已验证步骤 |
| 设计文件解析 | [运行板卡交接示例](docs/examples/board-handoff/README.md) | 最小化的合成输入、预期引脚与实际结果 |
| 调试与测试 | [GPIO 示例计划](examples/hil/gpio_smoke.json) · [模拟场景](spike/mock-scenarios/) | 后端类型、断言、失败步骤和脱敏日志 |
| 教学与文档 | [操作教程](docs/tutorials/README.md) | 操作系统、验证步骤、预期画面和常见问题 |

## 提交改动

1. 先在 [Issues](https://github.com/DataFlux-Robot/FLUXworkbench/issues) 搜索相关讨论。新功能可以先贴出希望完成的操作和验收方式。
2. 从最新的 `main` 创建独立分支，尽量让一次提交只解决一个问题。桌面应用开发环境见[安装说明](INSTALL.md)。
3. 运行与改动直接相关的验证。在 Pull Request 中写出命令、结果、尚未验证的部分，以及复现步骤。界面改动请附截图或短录屏。
4. 向本仓库的 `main` 分支发起 Pull Request。请明确区分合成输入、模拟设备、仿真和真板测试。提交资料前确认有权公开，删除密钥、设备序列号、客户资料和本地绝对路径。

## 验证方法

- **无硬件**。按照[交接示例](docs/examples/board-handoff/README.md)运行，检查两条连线，并对照档案和 AI 排障指南中的同一条记录。在副本里改错一次网络名，确认示例会阻止交接。使用 Node.js 和 Python 3.12 时，可运行 `node evals/runner/run.mjs --flow board-handoff`。
- **Python 服务**。安装 [Python 依赖](brain/requirements.txt) 后，在仓库根目录运行 `brain/.venv/bin/python scripts/smoke_flux_insight.py`。它会检查服务握手和工具注册，不会调用付费模型。
- **应用层**。运行 `pnpm --filter @fluxworkbench/app build`，再按照相关演示核对行为。[模拟测试](app/main/kernel/hil.smoke.ts)分别检查正常场景能否通过、故障场景能否在 `toggle` 步骤失败。
- **真板**。仅在确认目标和 Flash 布局后进行。请单列实际测试过的设备和步骤。参见[真板说明](docs/tutorials/03-real-bringup-and-bind.md)。

[报告问题](SUPPORT.md) · [私下反馈安全问题](SECURITY.md) · [社区行为准则](CODE_OF_CONDUCT.md)

## English

Start with a reproducible board case, a small parser fixture, a test, or a tutorial. Branch from `main` and open a focused pull request with the commands you ran, observed results, and any untested paths. Separate simulated results from hardware measurements. Remove serial numbers, credentials, and proprietary designs from public examples.

For the [offline handoff example](docs/examples/board-handoff/README.en.md), run `node evals/runner/run.mjs --flow board-handoff` with Node.js and Python 3.12. Set `FLUX_BRAIN_PY` to the Python executable if it is not available as `python3`. Check both pin traces, all five skill files and the mismatched-net case.
