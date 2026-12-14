# 不接开发板，复现一次板卡交接

同事给了你一个传感器工程。惯性传感器 U2 接到哪两个引脚？上次导入时，为什么查不到它们？这个例子用仓库里的解析器找出连线，记下一条排查经验，再从生成的 `.flux` 文件读回答案。

输入是两份教学用的合成片段。[sensor.ioc](sensor.ioc) 定义引脚功能，[sensor.NET](sensor.NET) 列出器件和网络。它们只供解析测试，不能用于制板或烧录。

## 运行示例

下载或克隆[仓库](https://github.com/DataFlux-Robot/FLUXworkbench)，在仓库根目录运行。使用带 SQLite FTS5 的 Python 3.12，无需桌面应用、模型密钥、联网或 USB 设备。

```bash
git clone https://github.com/DataFlux-Robot/FLUXworkbench.git
cd FLUXworkbench
```

在 Bash 中复制下方整段。也可以只把从 `import json` 到最后一行 `print(...)` 的代码保存为仓库根目录的 `handoff_demo.py`，运行 `python -B handoff_demo.py`。

```bash
python3.12 -B - <<'PY'
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

sys.path.insert(0, "brain")
from flux_brain import asset_store, devready, pcb_ingest

with TemporaryDirectory() as temp:
    asset_store.set_workspace(temp)
    profiles = str(Path(temp) / "boards.json")
    board = "sensor-demo"
    result = pcb_ingest.ingest_design("docs/examples/board-handoff", profiles, board)
    if "error" in result:
        raise RuntimeError(result["error"])
    pcb = asset_store.get_asset(result["asset_id"])["characterization"]
    for row in pcb["device_map"]:
        print(row["gpio"], row["signal"], "->", *row["connects_to"])

    record = devready.compose_devready(board, profiles)
    path = Path(record["flux_path"])
    lesson = "Match the I2C pin labels to the IMU net names."
    devready.add_board_lesson(board, "Missing GPIO labels", lesson, profiles)

    # A teammate can read this JSON file without querying the asset database.
    data = json.loads(path.read_text(encoding="utf-8"))["characterization"]
    pins = {p["pin"]: p["signal"] for p in data["body"]["pinmap"]["pins"]}
    assert pins == {"PB6": "I2C1_SCL", "PB7": "I2C1_SDA"}
    pairs = [(row["gpio"], row["net"]) for row in pcb["device_map"]]
    assert pairs == [("PB6", "IMU_SCL"), ("PB7", "IMU_SDA")], pairs
    assert data["mind"]["memory"][-1]["fix"] == lesson
    print(path.name, "|", data["mind"]["memory"][-1]["fix"])
PY
```

## 对照结果

```text
PB6 I2C1_SCL -> DemoIMU(U2.SCL)
PB7 I2C1_SDA -> DemoIMU(U2.SDA)
sensor-demo.flux | Match the I2C pin labels to the IMU net names.
```

前两行来自设计文件。最后一行是示例中手动写入、再从档案读回的经验。脚本退出时会清理临时工作区，保留你原有的板卡库。

## 换一个条件再试

在副本中把 `sensor.NET` 中的 `NODENAME IMU_SDA` 改为 `NODENAME UNRELATED`，保留引脚配置不变。重新运行时，第二行会退回到物理引脚 `U1.43`，连线断言也会失败。恢复 `IMU_SDA` 再运行即可对照。这个差别解释了为什么交接时需要保留网络名。

解析器会尝试近似匹配。如果引脚标签缺失或相似，例如 `IMU_SCL` 和 `IMU_SDA` 共有前缀，同一 GPIO 可能被分配给两条网络。实际项目仍需按原理图复核引脚和网络。这个例子验证的是文件解析和档案读写，电气连接与固件行为需要另行实测。

[解析器源码](../../../brain/flux_brain/pcb_ingest.py) · [档案源码](../../../brain/flux_brain/devready.py) · [查看桌面演示](../../tutorials/README.md) · [返回项目首页](../../../README.md)
