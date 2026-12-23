import { execFile, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { app, BrowserWindow as BW, nativeImage, screen } from "electron";
import { hideMacDockWithoutWindow } from "../../src/main/mac-dock";
import {
  createComputerUseHighlightWindow,
  createMainWindowController,
  createMainWindowHolder,
  createScreenAskWindow,
  showMainWindow,
} from "../../src/main/main-window";
import { ScreenAskWindowController } from "../../src/main/screen-ask-window";

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const arm = arg("arm", "enter"),
  out = arg("out", "/tmp/p"),
  winlist = arg("winlist", ""),
  budget = Number(arg("seconds", "75")) * 1000;
mkdirSync(out, { recursive: true });
app.setPath("userData", mkdtempSync(join(tmpdir(), "p36656-")));
const mac = process.platform === "darwin";
const report = {
  arm,
  electron: process.versions.electron,
  os: process.getSystemVersion(),
  cycles: [],
  errors: [],
};
const finish = () => {
  writeFileSync(join(out, `${arm}.json`), JSON.stringify(report, null, 1));
  process.stdout.write(`${`RESULT ${JSON.stringify(report)}`}
`);
  app.exit(0);
};
setTimeout(() => {
  report.guard = true;
  finish();
}, budget + 40000);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const list = () => (winlist ? JSON.parse(execFileSync(winlist, [String(process.pid)], { encoding: "utf8" })) : []);
const shot = (name, id) => {
  if (mac)
    try {
      execFileSync("screencapture", ["-x", ...(id ? ["-o", `-l${id}`] : []), join(out, `${arm}-${name}.png`)], {
        timeout: 8000,
      });
    } catch (e) {
      report.errors.push(String(e).slice(0, 200));
    }
};
const activate = (name) => new Promise((r) => (mac ? execFile("open", ["-a", name], () => r()) : r()));
const PAGE = `<!doctype html><title>OpenBot</title><body style="margin:0;background:#14532d;color:#fff;font:60px sans-serif;padding:80px">Chat list and conversation<div id=n style="font-size:160px">0</div><script>let i=0;setInterval(()=>{n.textContent=++i},100)</script>`;
const server = createServer((q, r) => {
  r.setHeader("Content-Type", "text/html");
  r.end(q.url?.includes("clear") ? "<!doctype html><title>OpenBot</title><body style='background:transparent'>" : PAGE);
});
process.on("uncaughtException", (e) => {
  report.errors.push(String(e.stack).slice(0, 400));
});
async function main() {
  await app.whenReady();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}`;
  process.env.ELECTRON_RENDERER_URL = url;
  report.display = screen.getPrimaryDisplay().bounds;
  const holder = createMainWindowHolder();
  const t = (k) => k;
  const controller = createMainWindowController({
    holder,
    statePath: join(app.getPath("userData"), "w.json"),
    appIconPath: "",
    developmentProfile: null,
    developmentRemoteRole: null,
    developmentTestClientEnabled: false,
    server: false,
    stopsFirstRenderer: false,
    isQuitting: () => false,
    keepRunningInBackground: () => true,
    getServices: () => null,
    getTranslate: () => t,
    getLayoutDirection: () => "ltr",
    onRendererLoadStarted() {},
    onRendererGone() {},
    onMainWindowCreated() {},
    reportError: (m, e) => report.errors.push(`${m}: ${String(e).slice(0, 200)}`),
    quitFromShortcut() {},
    workingAgents: () => [],
    quitGuard: () => "off",
    onHiddenWhileWorking() {},
  });
  const window = controller.openMainWindow();
  holder.current = window;
  await wait(500);
  if (!window.webContents.getURL().includes("127.0.0.1"))
    await window.loadURL(url).catch((e) => report.errors.push(String(e)));
  window.show();
  app.focus({ steal: true });
  await wait(2000);
  const { width, height } = screen.getPrimaryDisplay().bounds;
  const mine = () => new Set(BW.getAllWindows().map((w) => Number(w.getMediaSourceId().split(":")[1])));
  const extra = () => {
    const own = mine();
    return list().filter((w) => !own.has(w.id));
  };
  const big = (w) => w.alpha > 0 && w.w >= width * 0.9 && w.h >= height * 0.85;
  report.baseline = { windows: list(), own: [...mine()] };
  if (arm === "panels") {
    await panels(window, url);
    return finish();
  }
  const end = Date.now() + budget;
  let pictured = 0;
  while (Date.now() < end) {
    const delay = 100 + Math.round(Math.random() * 750);
    const events = [];
    const t0 = Date.now();
    const on = (n) => () => events.push(`${n}@${Date.now() - t0}`);
    const entered = on("enter"),
      left = on("leave"),
      hidden = on("hide");
    window.on("enter-full-screen", entered);
    window.on("leave-full-screen", left);
    window.on("hide", hidden);
    window.setFullScreen(true);
    let full;
    const act = () => {
      full = window.isFullScreen();
      events.push(`act@${Date.now() - t0}`);
    };
    if (arm === "enter") {
      await wait(delay);
      act();
      window.close();
    }
    if (arm === "exit") {
      await wait(2500);
      window.setFullScreen(false);
      await wait(delay);
      act();
      window.close();
    }
    if (arm === "toggle") {
      await wait(delay);
      act();
      window.setFullScreen(false);
    }
    const tool = (...args) => new Promise((done) => execFile(winlist, args, (_error, text) => done(text?.trim())));
    let extraReport;
    if (arm === "control") {
      const sample = tool("sample", String(process.pid), "4500");
      await wait(2300);
      act();
      window.setFullScreen(false);
      extraReport = JSON.parse((await sample) || "[]");
    }
    if (arm === "dock") {
      hideMacDockWithoutWindow(true);
      await wait(delay);
      act();
      window.close();
    }
    if (arm === "overlay") {
      const overlay = createComputerUseHighlightWindow(screen.getPrimaryDisplay().bounds);
      await overlay.loadURL(`${url}/clear`);
      overlay.showInactive();
      await wait(delay);
      act();
      window.close();
      await wait(delay);
      overlay.destroy();
    }
    if (arm === "reopen") {
      await wait(delay);
      act();
      window.close();
      await wait(50 + Math.round(Math.random() * 850));
      events.push(`reopen@${Date.now() - t0}`);
      showMainWindow(window);
    }
    if (arm === "mode") {
      await wait(report.cycles.length % 2 ? 2300 : delay);
      act();
      const change = tool("mode");
      if (report.cycles.length % 2) window.setFullScreen(false);
      extraReport = await change;
      await wait(500);
      if (window.isFullScreen()) window.close();
    }
    if (arm === "settled") {
      await wait(3000);
      act();
      window.close();
    }
    await wait(3500);
    const left1 = extra().filter(big);
    const cycle = {
      delay,
      fullAtAction: full,
      events,
      visible: window.isVisible(),
      fullScreen: window.isFullScreen(),
      copies: left1,
      extraReport,
    };
    if (left1.length) {
      if (pictured < 2) {
        shot(`copy-${pictured}`, left1[0].id);
        shot(`screen-${pictured}`);
      }
      window.show();
      window.focus();
      await wait(1200);
      const own = mine();
      cycle.afterReopen = { copies: extra().filter(big), main: list().filter((w) => own.has(w.id)) };
      if (pictured < 2) {
        shot(`reopen-copy-${pictured}`, left1[0].id);
        shot(`reopen-screen-${pictured}`);
        pictured++;
      }
      window.hide();
      await wait(400);
      cycle.afterWindowHide = extra().filter(big).length;
    }
    app.hide();
    await wait(500);
    app.show();
    window.show();
    app.focus({ steal: true });
    await wait(700);
    cycle.afterAppHideShow = extra().filter(big).length;
    if (window.isFullScreen()) {
      window.setFullScreen(false);
      await wait(2000);
    }
    window.off("enter-full-screen", entered);
    window.off("leave-full-screen", left);
    window.off("hide", hidden);
    report.cycles.push(cycle);
  }
  report.total = report.cycles.length;
  report.withCopy = report.cycles.filter((c) => c.copies.length).length;
  finish();
}
async function panels(main, url) {
  const display = screen.getPrimaryDisplay();
  const high = createComputerUseHighlightWindow(display.bounds);
  await high.loadURL(`${url}/clear`);
  high.showInactive();
  await wait(800);
  const hid = Number(high.getMediaSourceId().split(":")[1]);
  shot("highlight", hid);
  const pic = nativeImage.createFromPath(join(out, "panels-highlight.png"));
  let opaque = 0;
  const bytes = pic.isEmpty() ? null : pic.toBitmap();
  if (bytes) {
    for (let i = 3; i < bytes.length; i += 4) if (bytes[i] > 0) opaque++;
  }
  report.highlight = { windows: list(), id: hid, picture: bytes ? { pixels: bytes.length / 4, opaque } : null };
  high.destroy();
  report.screenAsk = [];
  for (let i = 0; i < 9; i++) {
    let made;
    const failures = [];
    const ctl = new ScreenAskWindowController({
      available: true,
      onShortcutRecording() {},
      screen,
      shortcuts: { register: () => true, unregister() {}, isRegistered: () => false },
      heldByAnotherApp: () => false,
      captureDisplay: () => Effect.succeed({ width: 1, height: 1, bgra: new Uint8Array(4) }),
      getMainWindow: () => main,
      presentMainWindow() {},
      createWindow: (b) => {
        made = createScreenAskWindow(b);
        return made;
      },
      loadWindow: (w) => w.loadURL(url),
      showInDock: () => false,
      reportFailure: (r) => failures.push(r),
    });
    const row = { mode: ["finder in front", "app switch during open", "app hidden"][i % 3] };
    try {
      ctl.configure({ serverId: "s", agentId: "a", agents: [{ id: "a", mainChat: true }], shortcut: null });
      if (i % 3 === 2) app.hide();
      await activate("Finder");
      await wait(700);
      ctl.open();
      await wait(700);
      await Effect.runPromise(ctl.takeSnapshot());
      const race = i % 3 === 1 ? activate("TextEdit") : null;
      ctl.ready();
      await wait(150 * (1 + (i % 2)));
      await race;
      await wait(700);
      row.shown = made && !made.isDestroyed() && made.isVisible();
      row.focused = made && !made.isDestroyed() && made.isFocused();
      if (row.shown) {
        const id = Number(made.getMediaSourceId().split(":")[1]);
        row.window = list().find((w) => w.id === id);
      }
      await activate("TextEdit");
      await wait(1200);
      await activate("Finder");
      await wait(1200);
      row.stillOpenAfterSwitch = !!made && !made.isDestroyed() && made.isVisible();
    } catch (e) {
      row.error = String(e.stack).slice(0, 300);
    }
    row.failures = failures;
    ctl.destroy();
    report.screenAsk.push(row);
    app.show();
    await wait(300);
  }
}
main().catch((e) => {
  report.crash = String(e?.stack ?? e).slice(0, 800);
  finish();
});
