# 安装 Flux Workbench · Installation

[返回首页](README.md) · [English overview](README.en.md) · [所有版本](https://github.com/DataFlux-Robot/FLUXworkbench/releases)

## 下载桌面版

从 [GitHub Releases](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) 的 **Assets** 区域选择安装包。下表列出 [v0.1.10](https://github.com/DataFlux-Robot/FLUXworkbench/releases/tag/v0.1.10) 提供的文件。安装包内含 Python 运行时，首次使用无需安装 Node.js 或 Python。

| 平台 | 安装包 | 使用方法 |
| --- | --- | --- |
| Windows x64 | `FluxWorkbench-0.1.10-win-x64.exe` | 运行安装向导 |
| macOS Apple Silicon | `FluxWorkbench-0.1.10-mac-arm64.dmg` | 打开磁盘映像并拖入“应用程序” |
| Linux x86-64 | `FluxWorkbench-0.1.10-linux-x86_64.AppImage` | 在下载目录运行 `chmod +x FluxWorkbench-0.1.10-linux-x86_64.AppImage` 后打开 |
| Debian / Ubuntu amd64 | `FluxWorkbench-0.1.10-linux-amd64.deb` | 在下载目录运行 `sudo apt install ./FluxWorkbench-0.1.10-linux-amd64.deb` |

macOS 包未经公证，此版本未提供 Intel Mac 安装包。如系统阻止启动，请先核实下载来源，并遵循设备的安全策略。也可以使用下方源码方式。

## 第一次打开

1. 先断开 USB 调试探针。打开工作台的内核调度器，选择「运行抢占演示」。
2. 观察模拟告警出现时的任务队列。设备任务优先取得空闲槽位，告警解除后其他队列继续派发。[对照演示](docs/tutorials/07-kernel-scheduler.md)
3. 要体验板卡调试，在「资产」中进入「设备调通」，在目标中明确写入 `mock`，例如 `mock stm32f103-bluepill`。检查任务记录中的后端类型。[查看示例](docs/tutorials/README.md)

只想验证文件读写时，直接运行[离线交接示例](docs/examples/board-handoff/README.md)。AI 对话和测试计划生成需配置模型。板卡 SDK、交叉编译器和 OpenOCD 根据目标设备另行准备。

## 连接真板前

**真板调通会改变设备状态。** 工作台检测到已匹配的开发板和 OpenOCD 时可能自动选择 `real`。验证过程可能复位、暂停芯片。验证成功后，绑定步骤可能擦除目标 Flash 扇区并写入 32 字节的档案标识。请先核对[板卡配置](skills/boards.json)、固件分区与[绑定实现](brain/flux_brain/chip_bind.py)，备份数据。对不确定的设备，保持探针断开。

完整的 USB 授权与真板流程优先支持 Linux。检测到 USB 设备、成功读取芯片标识、完成绑定和通过固件测试各有独立的结果。请逐项检查。[查看真板录屏与说明](docs/tutorials/03-real-bringup-and-bind.md)

## 从源码启动

以下命令使用 Bash、Node.js（版本见 [.nvmrc](.nvmrc)）、pnpm 9.15.0 和 Python 3.12。在仓库根目录运行。开发模式默认从 `brain/.venv` 启动 Python 服务。

```bash
git clone https://github.com/DataFlux-Robot/FLUXworkbench.git
cd FLUXworkbench
python3.12 -m venv brain/.venv
brain/.venv/bin/python -m pip install -r brain/requirements.txt
brain/.venv/bin/python scripts/smoke_flux_insight.py
pnpm install --frozen-lockfile
env -u ELECTRON_RUN_AS_NODE pnpm --filter @fluxworkbench/app dev
```

Windows 下可以设置 `FLUX_BRAIN_PY` 指向虚拟环境中的 `python.exe`。开发模式启动前请清除 `ELECTRON_RUN_AS_NODE`。

## 构建与发布说明

在完成上述依赖安装后，运行 `pnpm --filter @fluxworkbench/app build` 构建桌面应用。独立安装包还需要嵌入 Python。打包与发布步骤见 [运行时下载脚本](scripts/fetch-python.mjs) 和 [Release 工作流](.github/workflows/release.yml)。更新时请核对 [Releases](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) 提供的版本。

## English quick start

For a first experiment with no desktop dependencies, try the [offline board handoff](docs/examples/board-handoff/README.en.md). You can inspect the generated files without installing them.

Choose the Windows x64 installer, Apple Silicon disk image, or Linux AppImage / Debian package from [Releases](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest). Python is bundled. For a first run, disconnect debug probes and select **Run preempt demo**. Model-backed features require a configured model.

**Before connecting a board**, check the target flash layout and back up your data. Workbench may select a real target automatically, halt or reset it, then erase a flash sector and write a binding record. Use the [offline example](docs/examples/board-handoff/README.md) to explore the data flow without a device.
