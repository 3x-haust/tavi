import { cssVars, fonts } from "@axolotl/kit";

export const display = `"Gowun Dodum Tavi", ui-rounded, "Apple SD Gothic Neo", system-ui, sans-serif`;

export const rounded = `ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", Pretendard, system-ui, sans-serif`;

export const taviLight = {
  "page": "#f8f4ec",
  "surface": "#fffdf9",
  "ink": "#2f3038",
  "ink-2": "#6a6971",
  "ink-3": "#a29e96",
  "line": "rgb(47 48 56 / 0.1)",
  "blue": "#3f74c2",
  "blue-ink": "#ffffff",
  "blue-soft": "rgb(63 116 194 / 0.12)",
  "focus": "rgb(85 133 198 / 0.32)",
  "lift": "0 1px 2px rgb(60 50 30 / 0.05), 0 12px 32px -16px rgb(60 50 30 / 0.22)",
  "mark": "#3a3b45",
  "mark-bar": "#5585c6",
};

export const taviDark: Partial<typeof taviLight> = {
  "page": "#121214",
  "surface": "#1c1c1f",
  "ink": "#f3f0e9",
  "ink-2": "#a4a2a3",
  "ink-3": "#6d6b6e",
  "line": "rgb(243 240 233 / 0.1)",
  "blue": "#8fb4f0",
  "blue-ink": "#101318",
  "blue-soft": "rgb(143 180 240 / 0.14)",
  "focus": "rgb(143 180 240 / 0.3)",
  "lift": "0 1px 0 rgb(255 255 255 / 0.04) inset, 0 16px 36px -18px rgb(0 0 0 / 0.7)",
  "mark": "#f3f0e9",
  "mark-bar": "#6f9be0",
};

export const tavi = { light: taviLight, dark: { ...taviLight, ...taviDark } };

export const taviCss = `
${cssVars({ ...taviLight, rounded, display, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(taviDark)}
}
`;
