"""Reproduce the board handoff from synthetic inputs. No USB, LLM, or network."""

import argparse
import json
import shutil
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parents[2] / "brain"))
from flux_brain import asset_store, board_skillgen, devready, pcb_ingest  # noqa: E402

BOARD = "sensor-demo"
LESSON = "Check that the PB7 label matches IMU_SDA in the netlist."
EXPECTED = [("PB6", "IMU_SCL", "DemoIMU(U2.SCL)"), ("PB7", "IMU_SDA", "DemoIMU(U2.SDA)")]


def run(work: Path, design_dir: Path, out: Path | None) -> None:
    asset_store.set_workspace(str(work))
    profiles = str(work / "boards.json")
    result = pcb_ingest.ingest_design(str(design_dir), profiles, BOARD)
    if "error" in result:
        raise SystemExit(result["error"])
    design = asset_store.get_asset(result["asset_id"])["characterization"]
    traces = [
        (row["gpio"], row["net"], target)
        for row in design["device_map"]
        for target in row["connects_to"]
    ]
    for trace in traces:
        print(" -> ".join(trace))
    if sorted(traces) != EXPECTED:
        raise SystemExit("Wiring mismatch. Check sensor.ioc and sensor.NET before handing off.")

    profile = devready.compose_devready(BOARD, profiles)
    path = Path(profile["flux_path"])
    # Capture one hand-written fix and check the regenerated file on disk.
    devready.add_board_lesson(BOARD, "Missing I2C mapping", LESSON, profiles)
    data = json.loads(path.read_text(encoding="utf-8"))["characterization"]
    pins = {p["pin"]: p["signal"] for p in data["body"]["pinmap"]["pins"]}
    if (
        pins != {"PB6": "I2C1_SCL", "PB7": "I2C1_SDA"}
        or data["mind"]["memory"][-1]["fix"] != LESSON
    ):
        raise SystemExit("The board record did not retain the expected pins and lesson.")

    pack = board_skillgen.generate_board_skills(BOARD, str(work / "skills"))
    if "error" in pack:
        raise SystemExit(pack["error"])
    folder = Path(pack["skill_dir"])
    manifest = json.loads((folder / "skills.json").read_text(encoding="utf-8"))
    files = [folder / entry["path"] for entry in manifest["skills"]]
    guide = folder / f"{BOARD}-troubleshoot" / "SKILL.md"
    if len(files) != 5 or not all(f.is_file() for f in files) or guide not in files:
        raise SystemExit("Incomplete skill pack.")
    if LESSON not in guide.read_text(encoding="utf-8"):
        raise SystemExit("Troubleshooting guide did not inherit the fix.")
    print(f"{path.name} -> {len(files)} skills")
    print(f"{guide.parent.name}/SKILL.md")
    print(LESSON)

    if out is not None:
        # Never overwrite an existing directory or install anything into an agent.
        out.mkdir()
        shutil.copyfile(path, out / path.name)
        shutil.copytree(folder, out / "skills")
        print(f"Saved a review copy in {out}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--design", type=Path, default=HERE, help="Folder containing a copy of the two inputs."
    )
    parser.add_argument("--out", type=Path, help="Create a new folder for review copies.")
    args = parser.parse_args()
    if args.out is not None and args.out.exists():
        parser.error("--out must name a new directory")
    with TemporaryDirectory(prefix="flux-example-") as temp:
        run(Path(temp), args.design, args.out)
