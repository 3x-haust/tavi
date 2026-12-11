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

const display = `'Gowun Dodum Tavi', 'Apple SD Gothic Neo', sans-serif`;
const fontFace = `@font-face{font-family:'Gowun Dodum Tavi';src:url(data:font/woff2;base64,${readFileSync(join(site, "public/fonts/gowun-dodum.woff2")).toString("base64")}) format('woff2')}`;
const palette = {
  light: { page: "#f8f4ec", ink: "#2f3038", ink2: "#6a6971", ink3: "#a29e96" },
  dark: { page: "#121214", ink: "#f3f0e9", ink2: "#a4a2a3", ink3: "#6d6b6e" },
};
const hello = frames.lines[0][0];

const blue = { light: "#3f74c2", dark: "#8fb4f0" };
const demo = (p, keys, out, at = hello.frames.length) => {
  const live = at < hello.frames.length;
  const b = blue[p === palette.dark ? "dark" : "light"];
  const typed = [...hello.keys].map((k, n) => `<span style="color:${n === at - 1 && live ? b : n < at ? p.ink2 : p.ink3};opacity:${n < at ? 1 : 0.5}">${k}</span>`).join("");
  const text = live
    ? `<span style="text-decoration:underline;text-decoration-thickness:.035em;text-underline-offset:.16em;text-decoration-color:${b}">${hello.frames[at - 1]}</span><span style="display:inline-block;width:.035em;height:.92em;margin-left:.04em;vertical-align:-.1em;background:${b}"></span>`
    : hello.out;
  return `<div style="font:400 ${keys}px/1 ${mono};letter-spacing:.02em">${typed}</div>
  <div style="margin-top:${out * 0.12}px;margin-left:${-out * 0.04}px;font:400 ${out}px/1.3 ${display};color:${p.ink};white-space:pre">${text}</div>`;
};

const card = (p) => `<body style="background:${p.page}">
    <div style="position:absolute;left:76px;top:148px">${demo(p, 28, 124, 10)}</div>
  </body>`;

const og = (p, line, tag) => `<body style="background:${p.page};font-family:${font};color:${p.ink}">
  <div style="position:absolute;left:72px;top:58px;display:flex;align-items:center;gap:2px;font-weight:700;font-size:26px"><svg viewBox="0 0 100 100" width="44" height="44" style="margin-left:-10px">${mark()}</svg>Tavi<span style="margin-left:14px;font-weight:400;font-size:20px;color:${p.ink2}">${tag}</span></div>
  <div style="position:absolute;left:76px;top:184px">${demo(p, 30, 172)}</div>
  <p style="position:absolute;left:76px;top:488px;font-size:27px;color:${p.ink2}">${line}</p>
</body>`;

const tmp = mkdtempSync(join(tmpdir(), "tavi-site-"));
const jobs = [
  ["public/icon-32.png", 32, 32, `<body style="display:grid;place-items:center"><img src="${icon}" style="width:32px"></body>`],
  ["public/icon-180.png", 180, 180, `<body style="background:${cream}"><svg viewBox="0 0 100 100" width="180" height="180">${mark()}</svg></body>`],
  ["public/og/home.png", 1200, 630, og(palette.light, "한/영 키를 깜빡하고 쳐도 이렇게 나와요.", "Mac 입력기 · 무료")],
  ["public/og/home-en.png", 1200, 630, og(palette.light, "Typed with the keyboard still in English. Tavi fixes it.", "Mac input method · Free")],
  [join(tmp, "card-light.png"), 1080, 700, card(palette.light)],
  [join(tmp, "card-dark.png"), 1080, 700, card(palette.dark)],
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
for (const [out, width, height, body] of jobs) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: out.includes("card-") ? 2 : 1 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${fontFace}${base}</style></head>${body}</html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: out.startsWith("/") ? out : join(site, out), omitBackground: out.endsWith("-32.png") });
  await page.close();
}
await browser.close();
for (const s of ["light", "dark"]) execFileSync("cwebp", ["-quiet", "-q", "86", join(tmp, `card-${s}.png`), "-o", join(site, `public/card-${s}.webp`)]);
rmSync(tmp, { recursive: true, force: true });
console.log("wrote icons, share image and card shots");
