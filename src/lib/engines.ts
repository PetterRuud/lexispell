export const engines = [
  {
    id: "browser",
    label: "Browser",
    short: "Native spellCheck + lang",
  },
  {
    id: "hunspell",
    label: "Hunspell",
    short: "WASM in a Web Worker",
  },
] as const;

export type SpellEngine = (typeof engines)[number]["id"];
