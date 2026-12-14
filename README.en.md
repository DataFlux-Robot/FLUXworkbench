# Flux Workbench

**An open-source AI workbench for embedded systems and robotics, built by [DataFlux Dynamics](https://www.datafluxdynamics.ltd/en/fluxworkbench/).**

[简体中文](README.md) · [Download](https://github.com/DataFlux-Robot/FLUXworkbench/releases/latest) · [Setup](INSTALL.md) · [Contribute](CONTRIBUTING.md) · [MIT](LICENSE)

When a teammate hands you a controller board, you need to know how the sensors are wired, which tests ran, and what fixed the last failure. Flux Workbench brings design files, probe access, and test history together in a desktop app. A DevReady `.flux` file carries the findings into the next session.

[![Desktop walkthrough showing board discovery, verification, PCB connectivity, scheduling, and DevReady records](docs/media/hero-montage.gif)](docs/showcase.md)

[Download the 4:09 Mandarin walkthrough](https://github.com/DataFlux-Robot/FLUXworkbench/raw/refs/heads/main/docs/media/fluxworkbench-tutorial.mp4) · [Browse recorded demos](docs/tutorials/README.md)

## Try it without hardware

Run the [offline handoff example](docs/examples/board-handoff/README.md) from the repository root with Python 3.12 and SQLite FTS5. It parses two synthetic design files, maps the sensor to PB6 and PB7, adds a troubleshooting note, and reads the note back from a temporary DevReady file. It needs no API key.

To see scheduling in the desktop app, disconnect debug probes and choose **Run preempt demo** in the scheduler panel. The simulated alarm holds queued calls below device priority. In-flight calls finish normally. The next free slot goes to a waiting device call. This is application-level scheduling with no hard real-time guarantee.

## Explore the code

| Task | Implementation |
| --- | --- |
| Match STM32CubeMX pin labels with Altium/Protel nets | [PCB importer](brain/flux_brain/pcb_ingest.py) |
| Guide a user through a known workflow | [Guide registry](app/renderer/src/guides.ts) |
| Retrieve board context, draft a test plan and analyze logs | [Flux Insight MCP server](brain/flux_insight_mcp.py) |
| Dispatch tool calls and execute hardware-in-the-loop tests | [Queue](app/main/mcp_orchestrator.ts) · [Test runner](app/main/kernel/hil_runner.ts) |
| Keep pin data, troubleshooting notes and test history together | [DevReady](brain/flux_brain/devready.py) |

**Real hardware:** Linux is the primary platform for probe access. Device selection can be automatic. The binding step can erase and write a flash sector. Review the [hardware notes](INSTALL.md) before connecting a board. Confirm inferred connections against the schematic.

## Work with us

Contribute a sanitized board profile, a reproducible test, or a classroom walkthrough. [Request board support](https://github.com/DataFlux-Robot/FLUXworkbench/issues/new?template=board.yml) or see [how to contribute](CONTRIBUTING.md).

The open-source desktop app is part of DataFlux Dynamics’ [FluxPRSI research](https://www.datafluxdynamics.ltd/en/technology/fluxprsi/). Our robot CAD and mixed-reality prototypes are separate research projects outside this release.

Released under the [MIT license](LICENSE). Portions derive from OpenWork.
