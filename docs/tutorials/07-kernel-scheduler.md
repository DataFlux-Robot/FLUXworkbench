# 演示 07 · 模拟探针失联时，哪些任务先执行？

![告警发生时的排队和恢复过程](media/07-kernel-scheduler.gif)

**无需真板、模型或网络。** 这段演示模拟探针失联，用与普通工具调用相同的调度队列运行计时任务。画面读取 `scheduler.state` 事件。

## 操作步骤

打开右栏「内核调度器」，或点工作台右下角状态条进入总览，选择「运行抢占演示」。观察五档优先级和两个执行槽。

| 时刻 | 观察重点 |
| --- | --- |
| 提交任务 | 硬件在环测试和 AI 任务先占据两个槽位，构建和后台任务排队 |
| 模拟告警 | 暂停阈值变为 70。低于该值的调用继续排队，已在执行的调用继续运行 |
| 出现空位 | 等待中的设备任务优先取得空位。观察 `device.attach` 和 `rt.control-loop` |
| 告警解除 | 阈值回到 0，后续空位再次分给满足条件的排队任务 |

## 如何核对结果

[录制脚本](../../scripts/record-demos.mjs)收集调度快照，检查设备任务正在执行时，队列里是否仍有受阈值限制的低优先级调用。可在已经装好依赖、具备图形环境和录制脚本所需 Electron 版本的 Linux 环境中运行。

```bash
env -u ELECTRON_RUN_AS_NODE pnpm --filter @fluxworkbench/app build
env -u ELECTRON_RUN_AS_NODE node scripts/record-demos.mjs scheduler
```

[优先级定义](../../app/main/kernel/types.ts)为告警 90、设备 70、硬件在环 50、AI / 构建 / 资产 30、后台 10。可在[事件处理](../../app/main/index.ts)中搜索 `flux:schedulerDemo`，在[队列实现](../../app/main/mcp_orchestrator.ts)中查看 `pauseBelow`、`drain`、`resume`。

这个实验验证应用层的派发顺序。它没有测量物理探针断开的响应延迟，也不提供操作系统级的硬实时保证。

[返回演示目录](README.md)
