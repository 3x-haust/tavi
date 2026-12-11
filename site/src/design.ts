import { cssVars, fonts } from "@axolotl/kit";

export const serif = `ui-serif, "New York", Charter, "Iowan Old Style", Georgia, "Nanum Myeongjo", "Noto Serif KR", AppleMyungjo, "Batang", serif`;

export const taviLight = {
  "page": "#f5efe2",
  "ink": "#27241d",
  "ink-2": "#5e584c",
  "ink-3": "#958c7a",
  "line": "rgb(39 36 29 / 0.16)",
  "rule": "#27241d",
  "blue": "#3a66b0",
  "blue-soft": "rgb(58 102 176 / 0.12)",
  "mark": "#3a3b45",
  "mark-bar": "#5585c6",
};

export const taviDark: Partial<typeof taviLight> = {
  "page": "#17150f",
  "ink": "#e7e0d0",
  "ink-2": "#a8a08f",
  "ink-3": "#6f6858",
  "line": "rgb(231 224 208 / 0.14)",
  "rule": "#e7e0d0",
  "blue": "#93b2ea",
  "blue-soft": "rgb(147 178 234 / 0.16)",
  "mark": "#e7e0d0",
  "mark-bar": "#6f9be0",
};

export const tavi = { light: taviLight, dark: { ...taviLight, ...taviDark } };

export const taviCss = `
${cssVars({ ...taviLight, serif, mono: fonts.mono })}
&[data-scheme="dark"] {
${cssVars(taviDark)}
}
`;
