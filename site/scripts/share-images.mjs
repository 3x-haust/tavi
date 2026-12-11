import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { keyboardCss, keyboardHtml, keysFor, keyVars, vars } from "../src/keyboard.ts";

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

const rounded = `'SF Pro Rounded', -apple-system, 'Apple SD Gothic Neo', system-ui, sans-serif`;
const palette = {
  light: { page: "#f8f4ec", surface: "#fffdf9", ink: "#2f3038", ink2: "#6a6971", blue: "#3f74c2", line: "rgb(47 48 56 / .1)", focus: "rgb(85 133 198 / .32)", kb: keyVars.light },
  dark: { page: "#121214", surface: "#1c1c1f", ink: "#f3f0e9", ink2: "#a4a2a3", blue: "#8fb4f0", line: "rgb(243 240 233 / .1)", focus: "rgb(143 180 240 / .3)", kb: keyVars.dark },
};
const kbStyle = `<style>${keyboardCss(rounded)}</style>`;
const pressed = (html, ids) => ids.reduce((h, id) => h.replace(`data-k="${id}"`, `data-k="${id}" data-down`).replace(/class="(kk [^"]*)"( data-k="[^"]*" data-down)/, 'class="$1 down"$2'), html);
const field = (p, text, size) =>
  `<div style="display:flex;align-items:center;height:${size * 2.5}px;padding:0 ${size * 0.85}px;border-radius:${size * 0.5}px;background:${p.surface};box-shadow:0 0 0 1px ${p.line},0 0 0 ${size * 0.18}px ${p.focus},0 14px 36px -18px rgb(60 50 30 / .3);font:500 ${size}px ${rounded};color:${p.ink};white-space:pre">${text}<span style="display:inline-block;width:${Math.max(2, size / 14)}px;height:${size * 1.05}px;margin-left:2px;background:${p.blue}"></span></div>`;

const typing = frames.lines[1][2];
const shown = 6;
const before = frames.lines[1].slice(0, 2).map((w) => w.out).join(" ");
const typed = (p) => `${before} <span style="text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em;text-decoration-color:${p.blue}">${typing.frames[shown]}</span>`;
const board = (note, ids) => pressed(keyboardHtml(note), ids);

const card = (p) => `<body style="background:${p.page};${vars(p.kb).replace(/\n/g, "")}">${kbStyle}
    <div style="position:absolute;left:64px;top:64px;width:600px">${field(p, typed(p), 30)}</div>
    <div class="kb" style="position:absolute;left:40px;top:196px;width:1240px">${board("안 눌러도 돼요", keysFor(typing.keys[shown]))}</div>
  </body>`;

const og = (p) => `<body style="background:${p.page};font-family:${rounded};color:${p.ink};${vars(p.kb).replace(/\n/g, "")}">${kbStyle}
  <div style="position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:2px;font-weight:700;font-size:26px"><svg viewBox="0 0 100 100" width="44" height="44" style="margin-left:-10px">${mark()}</svg>Tavi</div>
  <p style="position:absolute;left:72px;top:150px;font-weight:700;font-size:74px;line-height:1.12;letter-spacing:-0.045em">한/영 키,<br>이제 안 눌러도 돼요.</p>
  <div style="position:absolute;left:690px;top:120px;width:460px">${field(p, typed(p), 26)}</div>
  <div class="kb" style="position:absolute;left:520px;top:390px;width:1000px">${board("안 눌러도 돼요", keysFor(typing.keys[shown]))}</div>
</body>`;

const tmp = mkdtempSync(join(tmpdir(), "tavi-site-"));
const jobs = [
  ["public/icon-32.png", 32, 32, `<body style="display:grid;place-items:center"><img src="${icon}" style="width:32px"></body>`],
  ["public/icon-180.png", 180, 180, `<body style="background:${cream}"><svg viewBox="0 0 100 100" width="180" height="180">${mark()}</svg></body>`],
  ["public/og/home.png", 1200, 630, og(palette.light)],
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
