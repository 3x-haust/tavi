type Key = { id: string; kind: "letter" | "num" | "mod" | "space" | "arrows"; a?: string; b?: string; w?: number; side?: "r" };

const letter = (s: string, ko: string): Key[] => [...s].map((c, i) => ({ id: c, kind: "letter", a: c.toUpperCase(), b: ko[i] }));
const num = (pairs: string): Key[] => pairs.split(" ").map((p) => ({ id: p[0], kind: "num", a: p[1], b: p[0] }));

export const rows: Key[][] = [
  [...num("`~ 1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0) -_ =+"), { id: "delete", kind: "mod", b: "delete", w: 1.5, side: "r" }],
  [{ id: "tab", kind: "mod", b: "tab", w: 1.5 }, ...letter("qwertyuiop", "ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ"), ...num("[{ ]} \\|")],
  [{ id: "caps", kind: "mod", a: "한/영", b: "caps lock", w: 1.8 }, ...letter("asdfghjkl", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ"), ...num(";: '\""), { id: "return", kind: "mod", b: "return", w: 1.7, side: "r" }],
  [{ id: "shift", kind: "mod", b: "shift", w: 2.3 }, ...letter("zxcvbnm", "ㅋㅌㅊㅍㅠㅜㅡ"), ...num(",< .> /?"), { id: "shift-r", kind: "mod", b: "shift", w: 2.2, side: "r" }],
  [
    { id: "fn", kind: "mod", b: "fn", w: 1 },
    { id: "control", kind: "mod", a: "⌃", b: "control", w: 1, side: "r" },
    { id: "option", kind: "mod", a: "⌥", b: "option", w: 1, side: "r" },
    { id: "command", kind: "mod", a: "⌘", b: "command", w: 1.25, side: "r" },
    { id: " ", kind: "space", w: 5 },
    { id: "command-r", kind: "mod", a: "⌘", b: "command", w: 1.25 },
    { id: "option-r", kind: "mod", a: "⌥", b: "option", w: 1 },
    { id: "arrows", kind: "arrows", w: 3 },
  ],
];

export function keysFor(ch: string): string[] {
  if (ch >= "A" && ch <= "Z") return [ch.toLowerCase(), "shift"];
  const shifted = rows.flat().find((k) => k.kind === "num" && k.a === ch);
  if (shifted) return [shifted.id, "shift"];
  return [ch];
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function keyboardHtml(note: string, dim = "caps"): string {
  const cap = (k: Key) => {
    const cls = `kk ${k.kind}${k.side ? " r" : ""}${k.id === dim ? " dim" : ""}`;
    const at = `class="${cls}" data-k="${esc(k.id)}" style="flex-grow:${k.w ?? 1}"`;
    if (k.kind === "arrows")
      return `<span class="kk-arrows" style="flex-grow:3"><span class="kk half" data-k="left"><i>◀︎</i></span><span class="ud"><span class="kk half" data-k="up"><i>▲︎</i></span><span class="kk half" data-k="down"><i>▼︎</i></span></span><span class="kk half" data-k="right"><i>▶︎</i></span></span>`;
    const tip = k.id === dim && note ? `<b class="tip">${esc(note)}</b>` : "";
    const a = k.a ? `<i class="ka">${esc(k.a)}</i>` : "";
    const b = k.b ? `<i class="kb-b">${esc(k.b)}</i>` : "";
    return `<span ${at}>${a}${b}${tip}</span>`;
  };
  return `<div class="kb-in">${rows.map((r) => `<div class="kb-row">${r.map(cap).join("")}</div>`).join("")}</div>`;
}

export const keyVars = {
  light: {
    "kb-deck": "linear-gradient(180deg, #ecebe7, #dedcd6)",
    "kb-deck-shadow":
      "inset 0 1px 0 rgb(255 255 255 / 0.9), inset 0 -1px 0 rgb(0 0 0 / 0.06), 0 50px 90px -40px rgb(90 70 35 / 0.38), 0 18px 30px -18px rgb(90 70 35 / 0.22)",
    "kb-key": "linear-gradient(180deg, #ffffff, #f7f6f3)",
    "kb-key-shadow": "0 0.14cqw 0 rgb(0 0 0 / 0.17), 0 0.35cqw 0.7cqw rgb(60 50 30 / 0.08)",
    "kb-key-down": "#efeee9",
    "kb-key-down-shadow": "0 0.03cqw 0 rgb(0 0 0 / 0.2)",
    "kb-label": "#35363c",
    "kb-label-2": "#8d8c90",
    "kb-dim": "rgb(0 0 0 / 0.035)",
    "kb-dim-line": "rgb(0 0 0 / 0.1)",
    "kb-hit": "#3f74c2",
    "kb-tip": "#2f3038",
    "kb-tip-ink": "#fbf8f1",
  },
  dark: {
    "kb-deck": "linear-gradient(180deg, #2c2c2f, #1d1d1f)",
    "kb-deck-shadow":
      "inset 0 1px 0 rgb(255 255 255 / 0.09), inset 0 -1px 0 rgb(0 0 0 / 0.4), 0 50px 90px -40px rgb(0 0 0 / 0.8), 0 18px 30px -18px rgb(0 0 0 / 0.6)",
    "kb-key": "linear-gradient(180deg, #1c1c1e, #151517)",
    "kb-key-shadow": "inset 0 0.06cqw 0 rgb(255 255 255 / 0.07), 0 0.14cqw 0 rgb(0 0 0 / 0.75), 0 0.35cqw 0.7cqw rgb(0 0 0 / 0.3)",
    "kb-key-down": "#0f0f11",
    "kb-key-down-shadow": "inset 0 0.04cqw 0 rgb(255 255 255 / 0.04)",
    "kb-label": "#e6e6eb",
    "kb-label-2": "#8e8e94",
    "kb-dim": "rgb(255 255 255 / 0.025)",
    "kb-dim-line": "rgb(255 255 255 / 0.1)",
    "kb-hit": "#8fb4f0",
    "kb-tip": "#f3efe6",
    "kb-tip-ink": "#1d1d1f",
  },
};

export const vars = (o: Record<string, string>) =>
  Object.entries(o)
    .map(([k, v]) => `--${k}: ${v};`)
    .join("\n");

export const keyboardCss = (font: string) => `
.kb { container-type: inline-size; width: 100%; border-radius: 2.6cqw; background: var(--kb-deck); box-shadow: var(--kb-deck-shadow); }
.kb-in { display: flex; flex-direction: column; gap: 0.75cqw; padding: 1.9cqw; }
.kb-row { display: flex; gap: 0.75cqw; height: 5.6cqw; }
.kk { position: relative; flex-basis: 0; min-width: 0; border-radius: 0.85cqw; background: var(--kb-key); box-shadow: var(--kb-key-shadow); color: var(--kb-label); font-family: ${font}; transition: transform 70ms ease-out, box-shadow 70ms ease-out, background 70ms ease-out; }
.kk i { position: absolute; font-style: normal; line-height: 1; transition: color 70ms ease-out; }
.kk.letter .ka { left: 0.85cqw; top: 0.8cqw; font-size: max(7px, 1.6cqw); font-weight: 500; }
.kk.letter .kb-b { right: 0.85cqw; bottom: 0.75cqw; font-size: max(6px, 1.35cqw); color: var(--kb-label-2); }
.kk.num .ka { left: 50%; top: 0.75cqw; transform: translateX(-50%); font-size: max(6px, 1.3cqw); color: var(--kb-label-2); }
.kk.num .kb-b { left: 50%; bottom: 0.8cqw; transform: translateX(-50%); font-size: max(6px, 1.5cqw); }
.kk.mod .ka { left: 0.85cqw; top: 0.8cqw; font-size: max(6px, 1.3cqw); font-weight: 500; }
.kk.mod .kb-b { left: 0.85cqw; bottom: 0.8cqw; font-size: max(5px, 1.05cqw); letter-spacing: 0.01em; }
.kk.mod.r .ka { left: auto; right: 0.85cqw; }
.kk.mod.r .kb-b { left: auto; right: 0.85cqw; }
.kk.down { transform: translateY(0.14cqw); background: var(--kb-key-down); box-shadow: var(--kb-key-down-shadow); }
.kk.down i { color: var(--kb-hit); }
.kk.dim { background: var(--kb-dim); box-shadow: inset 0 0 0 1px var(--kb-dim-line); }
.kk.dim i { opacity: 0.45; }
.kk-arrows { display: flex; gap: 0.75cqw; flex-basis: 0; min-width: 0; align-items: flex-end; }
.kk-arrows > .kk, .kk-arrows > .ud { flex: 1 1 0; }
.kk.half { height: 2.42cqw; }
.ud { display: flex; flex-direction: column; gap: 0.76cqw; }
.ud > .kk { flex: none; }
.kk.half i { left: 50%; top: 50%; transform: translate(-50%, -50%); font-size: max(4px, 0.75cqw); color: var(--kb-label-2); }
.tip { position: absolute; left: 0; bottom: calc(100% + 1.3cqw); z-index: 2; padding: 0.7cqw 1.2cqw; border-radius: 0.9cqw; background: var(--kb-tip); color: var(--kb-tip-ink); font: 600 max(11px, 1.45cqw)/1.2 ${font}; white-space: nowrap; box-shadow: 0 0.6cqw 1.6cqw -0.4cqw rgb(0 0 0 / 0.25); }
.tip::after { content: ""; position: absolute; left: 3.4cqw; top: 100%; border: 0.7cqw solid transparent; border-top-color: var(--kb-tip); border-bottom: 0; }
@container (max-width: 560px) { .kk .kb-b { display: none; } .kk.letter .ka, .kk.mod .ka { left: 50%; top: 50%; transform: translate(-50%, -50%); } .kk.mod.r .ka { left: 50%; right: auto; } .kk.num .ka { display: none; } .kk.num .kb-b { display: block; bottom: auto; top: 50%; transform: translate(-50%, -50%); } }
`;
