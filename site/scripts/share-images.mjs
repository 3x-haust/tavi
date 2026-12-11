import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const site = resolve(import.meta.dirname, "..");
const { chromium } = createRequire(resolve(site, "../../axolotl/package.json"))("playwright-core");
const frames = JSON.parse(readFileSync(join(site, "src/frames.json"), "utf8"));

const ink = "#3a3b45";
const bar = "#5585c6";
const cream = "#fdf9f1";
const mark = (stem = ink) =>
  `<path fill="${stem}" d="M43.9 24.3h2.3a4.3 4.3 0 0 1 4.3 4.3v30.9c0 4 2.5 6.8 6.5 6.8h2.3a4.55 4.55 0 0 1 0 9.1h-5.8c-8.5 0-13.9-5.9-13.9-15.4V28.6a4.3 4.3 0 0 1 4.3-4.3z"/><path fill="${bar}" d="M50.5 37.2h11.2a4.35 4.35 0 0 1 0 8.7H50.5z"/>`;
const appIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="23" fill="${cream}"/>${mark()}</svg>`;
writeFileSync(
  join(site, "public/icon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 64 64"><style>.s{fill:${ink}}@media (prefers-color-scheme:dark){.s{fill:#ecebe6}}</style>${mark("x").replace('fill="x"', 'class="s"')}</svg>\n`,
);
const icon = `data:image/svg+xml;base64,${Buffer.from(appIcon).toString("base64")}`;

const font = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Apple SD Gothic Neo', Pretendard, system-ui, sans-serif`;
const mono = `ui-monospace, 'SF Mono', Menlo, monospace`;
const base = `*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%}body{font-family:${font};-webkit-font-smoothing:antialiased}`;
const dots = (c) => `background-image:radial-gradient(${c} 1.6px, transparent 1.7px);background-size:28px 28px`;

const lines = frames.lines.map((words) => words.map((w) => w.out).join(" "));
const typing = frames.lines[1][2];
const shown = 6;
const before = frames.lines[1].slice(0, 2).map((w) => w.out).join(" ");

const palette = {
  light: { page: "#f7f5ef", sheet: "#fffdf8", ink: "#2c2d34", ink2: "#696a72", ink3: "#a3a29d", line: "rgb(44 45 52 / .1)", dot: "rgb(44 45 52 / .12)", blue: "#3f74c2", soft: "rgb(63 116 194 / .1)", key: "#fffdf8", keyEdge: "inset 0 -2px 0 rgb(44 45 52 / .12), 0 0 0 1px rgb(44 45 52 / .12)" },
  dark: { page: "#151519", sheet: "#1d1d22", ink: "#ecebe6", ink2: "#9c9ca3", ink3: "#64646b", line: "rgb(255 255 255 / .08)", dot: "rgb(255 255 255 / .08)", blue: "#7fa8ec", soft: "rgb(127 168 236 / .14)", key: "#26262c", keyEdge: "inset 0 -2px 0 rgb(0 0 0 / .35), 0 0 0 1px rgb(255 255 255 / .08)" },
};

const card = (p) => {
  const keys = [...typing.keys.slice(0, shown + 1)]
    .map((k, i, a) => `<kbd style="display:inline-grid;place-items:center;min-width:52px;height:58px;padding:0 12px;border-radius:12px;background:${i === a.length - 1 ? p.soft : p.key};color:${i === a.length - 1 ? p.blue : p.ink2};box-shadow:${p.keyEdge};font:500 27px/1 ${mono}">${k}</kbd>`)
    .join("");
  return `<body style="background:${p.page}">
    <div style="position:absolute;inset:0;background:${p.sheet};border-radius:0">
      <div style="display:flex;gap:11px;padding:24px 28px 0">${`<i style="width:16px;height:16px;border-radius:50%;background:${p.line}"></i>`.repeat(3)}</div>
      <div style="padding:64px 64px 0;font:500 50px/1.6 ${font};letter-spacing:-0.015em">
        <p style="color:${p.ink2}">${lines[0]}</p>
        <p style="color:${p.ink}">${before} <span style="text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:13px;text-decoration-color:${p.blue}">${typing.frames[shown]}</span><span style="display:inline-block;width:4px;height:62px;margin-left:3px;vertical-align:-11px;background:${p.blue}"></span></p>
      </div>
      <div style="display:flex;align-items:center;gap:18px;margin-top:44px;padding:36px 64px 0;border-top:1.5px solid ${p.line}">
        <span style="display:flex;gap:8px">${keys}</span>
      </div>
    </div>
  </body>`;
};

const og = `<body style="background:#f7f5ef;position:relative;overflow:hidden">
  <div style="position:absolute;inset:0;${dots("rgb(44 45 52 / .13)")};-webkit-mask-image:radial-gradient(80% 80% at 50% 50%, #000 20%, transparent 100%)"></div>
  <div style="position:absolute;left:80px;top:72px;bottom:72px;width:520px;display:flex;flex-direction:column;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:18px">
      <img src="${icon}" style="width:84px;height:84px;border-radius:19px;box-shadow:0 0 0 1px rgb(44 45 52 / .06),0 14px 30px -14px rgb(60 52 30 / .5)">
      <b style="font-size:42px;letter-spacing:-0.02em;color:#2c2d34">Tavi</b>
    </div>
    <div>
      <p style="font-size:66px;font-weight:700;letter-spacing:-0.04em;line-height:1.18;color:#2c2d34">한/영 키,<br>이제 안 눌러도 돼요.</p>
      <p style="margin-top:24px;font-size:24px;color:#696a72">Tavi는 무료 macOS 입력기예요.</p>
    </div>
  </div>
  <div style="position:absolute;right:64px;top:150px;width:520px;padding:34px 38px;border-radius:26px;background:#fffdf8;box-shadow:0 0 0 1px rgb(44 45 52 / .07),0 30px 60px -30px rgb(60 52 30 / .35);display:flex;flex-direction:column;gap:26px">
    ${[
      ["dkssudgktpdy", "안녕하세요"],
      ["APIfmf", "API를"],
      ["Figmafh", "Figma로"],
      ["3ro", "3개"],
    ]
      .map(([k, o]) => `<div style="display:flex;align-items:baseline;gap:18px"><span style="flex:none;font:500 22px ${mono};color:#a3a29d;width:196px">${k}</span><span style="font-size:22px;color:#5585c6">→</span><b style="white-space:nowrap;font-size:34px;font-weight:600;color:#2c2d34;letter-spacing:-0.01em">${o}</b></div>`)
      .join("")}
  </div>
</body>`;

const tmp = mkdtempSync(join(tmpdir(), "tavi-site-"));
const jobs = [
  ["public/icon-32.png", 32, 32, `<body style="display:grid;place-items:center"><img src="${icon}" style="width:32px"></body>`],
  ["public/icon-180.png", 180, 180, `<body style="background:${cream}"><svg viewBox="0 0 100 100" width="180" height="180">${mark()}</svg></body>`],
  ["public/og/home.png", 1200, 630, og],
  [join(tmp, "card-light.png"), 1080, 700, card(palette.light)],
  [join(tmp, "card-dark.png"), 1080, 700, card(palette.dark)],
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
for (const [out, width, height, body] of jobs) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: out.includes("card-") ? 2 : 1 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${base}</style></head>${body}</html>`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: out.startsWith("/") ? out : join(site, out), omitBackground: out.endsWith("-32.png") });
  await page.close();
}
await browser.close();
for (const s of ["light", "dark"]) execFileSync("cwebp", ["-quiet", "-q", "86", join(tmp, `card-${s}.png`), "-o", join(site, `public/card-${s}.webp`)]);
rmSync(tmp, { recursive: true, force: true });
console.log("wrote icons, share image and card shots");
