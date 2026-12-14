import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadVoiceoverParagraphs } from "../runner/voiceover.mjs";

const id = "board-handoff";
const vo = await loadVoiceoverParagraphs(id);
const example = fileURLToPath(new URL("../../docs/examples/board-handoff/", import.meta.url));

function frame(index, name, check) {
  return {
    name,
    async run(ctx) {
      const dir = await mkdtemp(join(tmpdir(), "flux-handoff-"));
      try {
        await ctx.prove(name, {
          voiceover: vo[index],
          assert: async () => {
            const result = await check(ctx, dir);
            ctx.recordEvidence({ type: "assertion", status: result ? "passed" : "failed", assertion: name });
            ctx.assert(result, name);
          },
        });
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
  };
}

function demo(ctx, args, cwd) {
  const result = spawnSync(process.env.FLUX_BRAIN_PY || "python3", [
    "-X", "utf8", join(example, "demo.py"), ...args,
  ], { encoding: "utf8", cwd });
  if (result.status === null) throw result.error || new Error("The demo was interrupted");
  ctx.output("Offline example", result.stdout + result.stderr);
  return result;
}

export default {
  id,
  title: "Hand off a sensor project to a new agent",
  kind: "internal",
  requiresApp: false,
  steps: [
    frame(0, "Both I2C traces match the synthetic design", async (ctx, dir) => {
      const { status, stdout } = demo(ctx, [], dir);
      return status === 0 && stdout.includes("PB6 -> IMU_SCL -> DemoIMU(U2.SCL)") &&
        stdout.includes("PB7 -> IMU_SDA -> DemoIMU(U2.SDA)");
    }),
    frame(1, "The five skill headers are readable and the troubleshooting note survives", async (ctx, dir) => {
      const out = join(dir, "handoff");
      if (demo(ctx, ["--out", out], dir).status !== 0) return false;
      const record = JSON.parse(await readFile(join(out, "sensor-demo.flux"), "utf8"));
      const fix = record.characterization.mind.memory.at(-1).fix;
      const { skills } = JSON.parse(await readFile(join(out, "skills", "skills.json"), "utf8"));
      let found = false;
      for (const { name, path } of skills) {
        const doc = await readFile(join(out, "skills", path), "utf8");
        const [start, key, description, end] = doc.split("\n");
        if (start !== "---" || key !== "name: " + name || end !== "---" ||
            !description.startsWith("description: ") || !JSON.parse(description.slice(13))) return false;
        if (name === "sensor-demo-troubleshoot") found = fix.includes("PB7") && doc.includes(fix);
      }
      ctx.output("Skill pack", skills.map(s => s.name).join("\n") + "\n\n" + fix);
      return skills.length === 5 && found;
    }),
    frame(2, "An unrelated net name stops the handoff", async (ctx, dir) => {
      const original = await readFile(join(example, "sensor.NET"), "utf8");
      await writeFile(join(dir, "sensor.NET"), original.replace("IMU_SDA", "UNRELATED"));
      await writeFile(join(dir, "sensor.ioc"), await readFile(join(example, "sensor.ioc")));
      const { status, stderr } = demo(ctx, ["--design", dir], dir);
      return status !== 0 && stderr.includes("Wiring mismatch");
    }),
  ],
};
