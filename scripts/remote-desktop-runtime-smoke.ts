import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const temp = process.env.RUNNER_TEMP ?? tmpdir();
const run = (command: string, args: string[], timeout = 180_000) =>
  spawnSync(command, args, { stdio: "inherit", timeout }).status;

if (process.platform === "darwin") {
  const out = join(process.cwd(), "probe-out");
  const windowList = join(temp, "winlist");
  const bundle = ".openbot-build/probe/main.cjs";
  run("sw_vers", []);
  run("xcrun", ["swiftc", "-O", "scripts/probe/winlist.swift", "-o", windowList]);
  if (!existsSync("node_modules/electron/dist")) run("node", ["node_modules/electron/install.js"]);
  run("bun", [
    "build",
    "scripts/probe/main.js",
    "--target=node",
    "--format=cjs",
    "--external=electron",
    "--external=koffi",
    `--outfile=${bundle}`,
  ]);
  const arms = process.arch === "arm64" ? ["control", "dock"] : ["control", "overlay", "reopen", "mode"];
  for (const arm of arms)
    run("node_modules/electron/dist/Electron.app/Contents/MacOS/Electron", [
      bundle,
      `--arm=${arm}`,
      `--seconds=${arm === "control" ? 25 : 60}`,
      `--out=${out}`,
      `--winlist=${windowList}`,
    ]);
  if (process.arch === "arm64") {
    run("bash", ["scripts/probe/app.sh", out, windowList], 300_000);
    for (const name of ["app-ax.txt", "app-baseline.json", "app-sample.json", "app-full.txt", "app-cycles.jsonl"])
      if (existsSync(join(out, name)))
        process.stdout.write(`${`FILE ${name}\n${readFileSync(join(out, name), "utf8")}`}\n`);
  }
  for (const name of existsSync(out) ? readdirSync(out).filter((file) => file.endsWith(".png")) : []) {
    const small = join(temp, name.replace(".png", ".jpg"));
    execFileSync("sips", [
      "-s",
      "format",
      "jpeg",
      "-s",
      "formatOptions",
      "45",
      "-Z",
      "640",
      join(out, name),
      "--out",
      small,
    ]);
    process.stdout.write(`${`IMAGE ${name} ${readFileSync(small).toString("base64")}`}\n`);
  }
}
process.exit(1);
