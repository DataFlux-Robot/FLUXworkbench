# Give the next agent a board-specific fix

[Project home](../../../README.en.md) · [Lab demos](../../showcase.en.md) · [简体中文](README.md)

A teammate hands you a sensor design and a note about a missing data line. Trace the two wires using the Workbench parser, then check that the note about PB7 survives in both the board record and the troubleshooting guide.

![Synthetic design. PB6 connects to the clock pin through IMU_SCL. PB7 connects to the data pin through IMU_SDA.](../../media/workbench/nets.png)

## Run locally

Use Python 3.12 with SQLite FTS5. If you have the code, run only the last line from the repository root. No network, model, USB device, desktop app or third-party Python package is needed to run the example.

```bash
git clone --depth 1 https://github.com/DataFlux-Robot/FLUXworkbench.git
cd FLUXworkbench
python3 -X utf8 docs/examples/board-handoff/demo.py
```

On Windows, substitute `py -3.12` for `python3`. The temporary workspace is cleaned up on exit. Your existing board library stays untouched.

```text
PB6 -> IMU_SCL -> DemoIMU(U2.SCL)
PB7 -> IMU_SDA -> DemoIMU(U2.SDA)
sensor-demo.flux -> 5 skills
sensor-demo-troubleshoot/SKILL.md
Check that the PB7 label matches IMU_SDA in the netlist.
```

## Inspect the files

Save a copy in a directory that does not already exist.

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py --out handoff
```

| Open | Check |
| --- | --- |
| [sensor.ioc](sensor.ioc) and [sensor.NET](sensor.NET) | Pin functions, net names and the two terminals of U2 |
| `handoff/sensor-demo.flux` | Read `characterization.body.pinmap.pins` and `characterization.mind.memory` in the JSON record |
| `handoff/skills/skills.json` | Find the five guides covering navigation, setup, interview, build and troubleshooting |
| `handoff/skills/sensor-demo-troubleshoot/SKILL.md` | Search for `IMU_SDA` to verify that the human-authored fix made it into the guide |

The skill files are generated from templates for inspection. The example installs nothing into an agent. The inputs are synthetic teaching fragments. Do not use their outputs to wire a board, flash firmware or configure device permissions.

## Break one connection

Create a directory named `broken` at the repository root. Copy [sensor.ioc](sensor.ioc) and [sensor.NET](sensor.NET) into it. In the copy, change only `NODENAME IMU_SDA` to `NODENAME UNRELATED`.

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py --design broken
```

The data net no longer matches the expected PB7 trace. The example reports `Wiring mismatch` and exits with a nonzero status. Restore the net name and run it again.

The check is specific to this fixture. The importer uses approximate matching. If labels are missing, similar net names can map to the same pin. Check a real design against its schematic and test electrical behavior and firmware separately.

[Example](demo.py) · [Importer](../../../brain/flux_brain/pcb_ingest.py) · [Board record](../../../brain/flux_brain/devready.py) · [Skill generator](../../../brain/flux_brain/board_skillgen.py) · [Regression test](../../../evals/flows/board-handoff.flow.mjs)
