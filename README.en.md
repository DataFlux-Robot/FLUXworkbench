[![Flux Workbench — AI agents for real hardware. Open source by DataFlux Dynamics. Concept artwork from the company website.](docs/media/workbench/hero-en.jpg)](https://www.datafluxdynamics.ltd/en/fluxworkbench/)

<p align="center">
  <a href="https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest"><strong>Download</strong></a>　 · 　<a href="docs/showcase.en.md">Lab demos</a>　 · 　<a href="docs/examples/board-handoff/README.en.md">Try offline</a>　 · 　<a href="CONTRIBUTING.md#english">Contribute</a>　 · 　<a href="README.md"><strong>简体中文</strong></a>
</p>

**Flux Workbench is an open-source workbench for AI agents and embedded hardware, built by [DataFlux Dynamics](https://www.datafluxdynamics.ltd/en/).** Trace a sensor back to its pins, check a chip through a debug probe, and turn a fix into a skill the next engineer or agent can use.

[![Sixteen seconds of desktop recordings. Trace a thermal sensor, read a chip ID from a real board, simulate probe loss, then open a DevReady record.](docs/media/workbench/bench.gif)](docs/showcase.en.md)

<p align="center">
  <a href="https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4">Download the 4:09 walkthrough (Mandarin)</a>　 · 　<a href="docs/tutorials/README.md">Browse individual recordings</a>
</p>

## Turn a hardware fix into an agent skill

A teammate hands you a robot controller. Which pins carry the clock and data signals for the motion sensor? What went wrong the last time someone imported the board?

Run this from the repository root with Python 3.12 and SQLite FTS5. The example runs offline with the Python standard library. No board or API key is required.

```bash
python3 -X utf8 docs/examples/board-handoff/demo.py
```

```text
PB6 -> IMU_SCL -> DemoIMU(U2.SCL)
PB7 -> IMU_SDA -> DemoIMU(U2.SDA)
sensor-demo.flux -> 5 skills
sensor-demo-troubleshoot/SKILL.md
Check that the PB7 label matches IMU_SDA in the netlist.
```

The first two lines come from [synthetic design files](docs/examples/board-handoff/README.en.md). The last line is a note supplied by an engineer. Workbench saves it to the board record and carries it into the troubleshooting guide. [Keep a copy or break a net name](docs/examples/board-handoff/README.en.md#inspect-the-files) to see exactly where a bad handoff stops.

## What if a probe disconnects while an agent is thinking?

The desktop app schedules device calls, hardware-in-the-loop tests, model requests and builds in the same queue. In this simulation, a test and an agent call occupy both slots when the probe alarm fires.

[![The simulated alarm starts at 1.6 seconds. Each device call receives the next free slot. Builds resume when the alarm clears at six seconds.](docs/media/workbench/dispatch.png)](docs/tutorials/07-kernel-scheduler.md)

In-flight calls finish. Device calls get the next available slots. The queued build waits for the alarm to clear. The diagram shows the delays configured in the demo. This application-level queue makes no hard real-time guarantee.

[Replay the experiment](docs/showcase.en.md) · [Inspect the queue](app/main/mcp_orchestrator.ts) · [Run the mock HIL test](app/main/kernel/hil.smoke.ts)

## Work with your board

| Task | How to start | What you can check |
| --- | --- | --- |
| Explore an unfamiliar PCB | [Import CubeMX pin labels and an Altium / Protel netlist](brain/flux_brain/pcb_ingest.py) | Select a component and follow its nets to the MCU |
| Check probe connectivity | [Watch the NUCLEO-H743ZI2 recording](docs/tutorials/media/03-real-bringup-and-bind.gif) | Read the chip ID `0x20036450` |
| Test firmware behavior | [Draft a plan with a model](brain/flux_insight_mcp.py) and [execute its steps](app/main/kernel/hil_runner.ts) | Inspect assertions, failed steps and skipped dependencies |
| Hand off the project | [Generate a DevReady record](brain/flux_brain/devready.py) and [agent skills](brain/flux_brain/board_skillgen.py) | Inspect the pin map, test history and troubleshooting notes |

[Windows, macOS and Linux releases](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) · [Installation](INSTALL.md#english-quick-start) · [Board profiles](skills/boards.json) · [Support](SUPPORT.md)

> **Disconnect debug probes for your first run.** Workbench can select a connected target automatically. Binding erases and writes a flash sector. Check the memory layout and back up the board first. Linux is the primary platform for physical probes. Chat and AI-generated plans require a configured model.

## Build with DataFlux Dynamics

[![Our vision for machines that help build the next machine. AI concept art from DataFlux Dynamics.](docs/media/workbench/mission-en.jpg)](https://www.datafluxdynamics.ltd/en/vision/)

When a robot changes controllers, we want engineers to know exactly which tests to repeat. In our [FluxPRSI research](https://www.datafluxdynamics.ltd/en/technology/fluxprsi/), Workbench organizes experiments and DevReady keeps the evidence that informs the next design.

We also publish [FluxPCB](https://github.com/DataFlux-Robot/fluxpcb) for circuit board design. Our [robot CAD and mixed-reality prototypes](docs/showcase.en.md#beyond-the-board) are separate research projects outside the desktop release.

**Which board should we support next?** [Share your board and a test goal](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml) or [contribute a reproducible case](CONTRIBUTING.md#english). Star the repository to find it again when your next board arrives.

Selected for the [second cohort of the Youth Open Source Fund Seed Program](https://www.metax-tech.com/ndetail/12707.html), foundation tier.

[DataFlux Dynamics](https://www.datafluxdynamics.ltd/en/) · [Research](https://www.datafluxdynamics.ltd/en/research/) · [Partnerships](https://www.datafluxdynamics.ltd/en/partners/) · [Security](SECURITY.md) · [MIT license and OpenWork attribution](LICENSE)
