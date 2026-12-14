[![Flux Workbench lab notes. Four hardware experiments. Concept art from DataFlux Dynamics.](media/workbench/bench-en.jpg)](../README.en.md)

<p align="center">
  <a href="../README.en.md">Home</a>　 · 　<a href="https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4">4:09 video · Mandarin</a>　 · 　<a href="https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest">Download</a>　 · 　<a href="showcase.md">简体中文</a>
</p>

**How do you know an agent got a hardware task right?** Inspect the wiring, look at what the chip returned, check that a test can fail, then see whether the fix reaches the next agent. The four experiments use different inputs.

## 01　Where does this sensor connect?

Select the **MLX90640** thermal sensor in the Vigilator project. Workbench highlights **PA5 and PA6** by matching CubeMX pin labels to an Altium / Protel netlist. Check the resulting connections against the schematic.

[![Selecting the MLX90640 highlights both pins in the wiring graph.](tutorials/media/01-pcb-to-bsp.gif)](tutorials/01-pcb-to-bsp.md)

[Import recording](tutorials/01-pcb-to-bsp.md) · [Parser](../brain/flux_brain/pcb_ingest.py)

## 02　Did the chip respond?

In the **NUCLEO-H743ZI2 hardware recording**, the probe reads `0x20036450`. That confirms a successful chip ID read during this session. Verifying firmware behavior takes another test.

[![The second clip shows the chip ID on a physical board. The third clip shows a separate simulated alarm.](media/workbench/bench.gif)](tutorials/03-real-bringup-and-bind.md)

[Full recording](tutorials/media/03-real-bringup-and-bind.gif) · [OpenOCD agent](../app/main/kernel/agents/openocd.ts) · [Hardware precautions](../INSTALL.md#english-quick-start)

> Workbench can select a target automatically and halt or reset it. Binding erases and writes a flash sector. Disconnect probes for your first run.

## 03　Can the same test detect a fault?

Run one [GPIO plan](../examples/hil/gpio_smoke.json) against two mock scenarios. The runner samples the GPIO output register twice, 200 ms apart. The `toggle` assertion compares the readings.

| Mock input | Verdict | Observation |
| --- | --- | --- |
| [Healthy scenario](../spike/mock-scenarios/stm32f103_default.json) | `PASS` | The register values differ |
| [Fault scenario](../spike/mock-scenarios/stm32f103_fault.json) | `FAIL · toggle` | The values match and the runner identifies the failed step |

The [smoke test](../app/main/kernel/hil.smoke.ts) requires both outcomes. This checks the assertion logic. A physical LED still requires a hardware test.

<details>
<summary><strong>Simulate a probe disconnect and watch both slots</strong></summary>

Open the scheduler in the desktop app and select <strong>Run preempt demo</strong>. The test and agent calls in progress finish. Device calls get the next free slots, while a queued build waits until the alarm clears.

![Illustrated schedule using the demo delays. Orange marks probe loss, green marks recovery.](media/workbench/dispatch.png)

[Recording](tutorials/media/07-kernel-scheduler.gif) · [Demo events](../app/main/index.ts) · [Queue](../app/main/mcp_orchestrator.ts)

</details>

## 04　Does the next agent get the fix?

This experiment needs only Python. Import two synthetic design files and save a human-authored note about PB7. The example checks that the same note appears in the generated `sensor-demo-troubleshoot/SKILL.md`.

[![PB6 and PB7 carry the synthetic sensor clock and data nets to U2.](media/workbench/nets.png)](examples/board-handoff/README.en.md)

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py
```

[Run the example and keep the files](examples/board-handoff/README.en.md) · [DevReady implementation](../brain/flux_brain/devready.py) · [Skill generator](../brain/flux_brain/board_skillgen.py)

## Beyond the board

Within [FluxPRSI](https://www.datafluxdynamics.ltd/en/technology/fluxprsi/), Workbench coordinates experiments and DevReady preserves the board profile, test history and fixes. That gives the team a starting point for deciding which tests to repeat when a controller changes.

- **Public projects**　[Flux Workbench](../README.en.md) focuses on device bring-up and verification. [FluxPCB](https://github.com/DataFlux-Robot/fluxpcb) covers circuit board design and verification. Each can be used independently.
- **Research prototypes**　DataFlux Dynamics uses FluxCADStudio to explore parametric robot design, a mixed-reality workshop to inspect the Kestrel-T3 tripod robot at full scale, and [PRSI Seed](https://www.datafluxdynamics.ltd/en/technology/prsi-seed/) to study assembly and measurement. These prototypes are outside this desktop release.

[![DataFlux Dynamics vision for future manufacturing. AI concept art.](media/workbench/mission-en.jpg)](https://www.datafluxdynamics.ltd/en/vision/)

[Share a board](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml) · [Contribute](../CONTRIBUTING.md#english) · [Contact the team](https://www.datafluxdynamics.ltd/en/partners/) · [All recordings](tutorials/README.md)
