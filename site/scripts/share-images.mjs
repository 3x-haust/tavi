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

const serif = `Charter, 'Iowan Old Style', Georgia, AppleMyungjo, serif`;
const palette = {
  light: { page: "#f5efe2", ink: "#27241d", ink2: "#5e584c", ink3: "#958c7a", blue: "#3a66b0", soft: "rgb(58 102 176 / .12)" },
  dark: { page: "#17150f", ink: "#e7e0d0", ink2: "#a8a08f", ink3: "#6f6858", blue: "#93b2ea", soft: "rgb(147 178 234 / .16)" },
};
const caret = (c, h) => `<span style="display:inline-block;width:4px;height:${h}px;margin-left:4px;vertical-align:-${Math.round(h * 0.12)}px;background:${c}"></span>`;

const card = (p) => {
  const keys = [...typing.keys.slice(0, shown + 1)]
    .map((k, i, a) => `<span style="padding:0 4px;border-radius:5px;${i === a.length - 1 ? `background:${p.soft};color:${p.blue}` : ""}">${k}</span>`)
    .join("");
  return `<body style="background:${p.page};font-family:${serif};padding:110px 0 0 80px">
    <p style="font:20px ${mono};color:${p.ink3};margin-bottom:34px">§2</p>
    <p style="font-size:44px;line-height:1.55;color:${p.ink3}">${lines[0]}</p>
    <p style="font-size:44px;line-height:1.55;color:${p.ink}">${before} <span style="text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:12px;text-decoration-color:${p.blue}">${typing.frames[shown]}</span>${caret(p.blue, 44)}</p>
    <p style="margin-top:56px;font:22px ${mono};color:${p.ink3}">${keys}</p>
  </body>`;
};

const head = frames.hero.ko.map((w) => w.out).join(" ").replace("안 ", "안<br>");
const og = `<body style="background:#f5efe2;font-family:${serif};color:#27241d;padding:64px 80px;display:flex;flex-direction:column;justify-content:space-between">
  <div style="display:flex;align-items:center;gap:4px;font-style:italic;font-size:30px"><svg viewBox="0 0 100 100" width="52" height="52" style="margin-left:-12px">${mark()}</svg>Tavi</div>
  <div style="display:grid;grid-template-columns:1fr 250px;gap:40px;align-items:end">
    <p style="font-size:92px;line-height:1.2;letter-spacing:-0.03em">${head}${caret("#3a66b0", 88)}</p>
    <div style="font:17px/1.7 ${mono};color:#958c7a;padding-bottom:18px">누른 키<br><span style="color:#5e584c">${frames.hero.ko.map((w) => w.keys).join(" ")}</span></div>
  </div>
  <p style="font-size:26px;color:#5e584c">Tavi는 한국어와 영어를 한 번에 치게 해 주는 무료 macOS 입력기예요.</p>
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
