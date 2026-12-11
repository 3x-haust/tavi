import { cssVars, fonts } from "@axolotl/kit";

export const taviLight = {
  "page": "#f7f5ef",
  "sheet": "#fffdf8",
  "panel": "#efece4",
  "ink": "#2c2d34",
  "ink-2": "#696a72",
  "ink-3": "#a3a29d",
  "line": "rgb(44 45 52 / 0.1)",
  "dot": "rgb(44 45 52 / 0.13)",
  "blue": "#3f74c2",
  "blue-soft": "rgb(63 116 194 / 0.1)",
  "mark": "#3a3b45",
  "mark-bar": "#5585c6",
  "key": "#fffdf8",
  "key-edge": "inset 0 -2px 0 rgb(44 45 52 / 0.12), 0 0 0 1px rgb(44 45 52 / 0.12), 0 1px 2px rgb(44 45 52 / 0.06)",
  "lift": "0 1px 0 rgb(255 255 255 / 0.7) inset, 0 0 0 1px rgb(44 45 52 / 0.07), 0 30px 60px -30px rgb(60 52 30 / 0.28)",
};

export const taviDark: Partial<typeof taviLight> = {
  "page": "#151519",
  "sheet": "#1d1d22",
  "panel": "#1b1b20",
  "ink": "#ecebe6",
  "ink-2": "#9c9ca3",
  "ink-3": "#64646b",
  "line": "rgb(255 255 255 / 0.08)",
  "dot": "rgb(255 255 255 / 0.08)",
  "blue": "#7fa8ec",
  "blue-soft": "rgb(127 168 236 / 0.14)",
  "mark": "#ecebe6",
  "mark-bar": "#6f9be0",
  "key": "#26262c",
  "key-edge": "inset 0 -2px 0 rgb(0 0 0 / 0.35), 0 0 0 1px rgb(255 255 255 / 0.08)",
  "lift": "0 1px 0 rgb(255 255 255 / 0.05) inset, 0 0 0 1px rgb(255 255 255 / 0.07), 0 30px 60px -30px rgb(0 0 0 / 0.6)",
};

export const tavi = { light: taviLight, dark: { ...taviLight, ...taviDark } };

export const taviCss = `
${cssVars({ ...taviLight, font: fonts.text, display: fonts.display, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(taviDark)}
}
`;
