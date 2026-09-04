import type { LanguageCode } from "../lib/languages";
import { tokenize } from "../lib/tokenize";

type HunspellInstance = {
  spell(word: string): boolean;
  suggest(word: string): string[];
  addWord(word: string): void;
  dispose(): void;
};

type HunspellFactory = {
  mountBuffer(buffer: Uint8Array, fileName: string): string;
  create(affPath: string, dictPath: string): HunspellInstance;
};

type Incoming =
  | { id: number; type: "load"; language: LanguageCode; extraWords?: string[] }
  | { id: number; type: "check"; text: string }
  | { id: number; type: "suggest"; word: string }
  | { id: number; type: "add"; word: string };

type Issue = {
  word: string;
  start: number;
  end: number;
};

let factory: HunspellFactory | null = null;
let hunspell: HunspellInstance | null = null;
let loadedLanguage: LanguageCode | null = null;

const dictionaryPath: Record<LanguageCode, string> = {
  "nb-NO": "/dictionaries/nb",
  "nn-NO": "/dictionaries/nn",
  en: "/dictionaries/en",
};

function wrapFactory(wasm: {
  cwrap: (
    name: string,
    returnType: string | null,
    argTypes: string[],
  ) => (...args: number[]) => number;
  stringToNewUTF8: (value: string) => number;
  UTF8ToString: (ptr: number) => string;
  getValue: (ptr: number, type: string) => number;
  _malloc: (size: number) => number;
  _free: (ptr: number) => void;
  FS: {
    mkdir: (path: string) => void;
    writeFile: (path: string, data: Uint8Array) => void;
  };
}): HunspellFactory {
  const native = {
    create: wasm.cwrap("Hunspell_create", "number", ["number", "number"]),
    destroy: wasm.cwrap("Hunspell_destroy", null, ["number"]),
    spell: wasm.cwrap("Hunspell_spell", "number", ["number", "number"]),
    suggest: wasm.cwrap("Hunspell_suggest", "number", [
      "number",
      "number",
      "number",
    ]),
    freeList: wasm.cwrap("Hunspell_free_list", null, [
      "number",
      "number",
      "number",
    ]),
    add: wasm.cwrap("Hunspell_add", "number", ["number", "number"]),
  };
  const pointerSize = 4;
  const mountRoot = `/${crypto.randomUUID()}`;
  wasm.FS.mkdir(mountRoot);

  const withUTF8 = <T>(values: string[], fn: (...ptrs: number[]) => T): T => {
    const ptrs = values.map((value) => wasm.stringToNewUTF8(value.normalize()));
    try {
      return fn(...ptrs);
    } finally {
      for (const ptr of ptrs) {
        wasm._free(ptr);
      }
    }
  };

  return {
    mountBuffer(buffer, fileName) {
      const dir = `${mountRoot}/${crypto.randomUUID()}`;
      wasm.FS.mkdir(dir);
      const path = `${dir}/${fileName}`;
      wasm.FS.writeFile(path, buffer);
      return path;
    },
    create(affPath, dictPath) {
      const hunspellPtr = withUTF8([affPath, dictPath], native.create);
      return {
        spell: (word) =>
          withUTF8([word], (wordPtr) => native.spell(hunspellPtr, wordPtr)) !==
          0,
        suggest: (word) => {
          const listPtr = wasm._malloc(pointerSize);
          try {
            const count = withUTF8([word], (wordPtr) =>
              native.suggest(hunspellPtr, listPtr, wordPtr),
            );
            if (!Number.isFinite(count) || count <= 0 || count > 32) {
              return [];
            }
            const arrayPtr = wasm.getValue(listPtr, "*");
            if (!arrayPtr) {
              return [];
            }
            const results = Array.from({ length: count }, (_, index) =>
              wasm.UTF8ToString(
                wasm.getValue(arrayPtr + index * pointerSize, "*"),
              ),
            );
            native.freeList(hunspellPtr, listPtr, count);
            return results;
          } finally {
            wasm._free(listPtr);
          }
        },
        addWord: (word) => {
          withUTF8([word], (wordPtr) => native.add(hunspellPtr, wordPtr));
        },
        dispose: () => {
          native.destroy(hunspellPtr);
        },
      };
    },
  };
}

async function loadFactory() {
  if (factory) {
    return factory;
  }
  const url = new URL("/hunspell/hunspell.web.mjs", self.location.origin).href;
  const mod = (await import(/* webpackIgnore: true */ url)) as {
    default: () => Promise<Parameters<typeof wrapFactory>[0]>;
  };
  factory = wrapFactory(await mod.default());
  return factory;
}

async function loadLanguage(language: LanguageCode, extraWords: string[] = []) {
  const wasm = await loadFactory();
  const base = dictionaryPath[language];
  const [aff, dic] = await Promise.all([
    fetch(`${base}/index.aff`).then((response) => {
      if (!response.ok) {
        throw new Error(`Could not load ${language} affix file`);
      }
      return response.arrayBuffer();
    }),
    fetch(`${base}/index.dic`).then((response) => {
      if (!response.ok) {
        throw new Error(`Could not load ${language} dictionary`);
      }
      return response.arrayBuffer();
    }),
  ]);

  hunspell?.dispose();
  const affPath = wasm.mountBuffer(new Uint8Array(aff), `${language}.aff`);
  const dicPath = wasm.mountBuffer(new Uint8Array(dic), `${language}.dic`);
  hunspell = wasm.create(affPath, dicPath);
  for (const word of extraWords) {
    hunspell.addWord(word);
  }
  loadedLanguage = language;
}

self.onmessage = async (event: MessageEvent<Incoming>) => {
  const message = event.data;
  try {
    if (message.type === "load") {
      await loadLanguage(message.language, message.extraWords);
      self.postMessage({
        id: message.id,
        type: "ready",
        language: message.language,
      });
      return;
    }

    if (!hunspell || !loadedLanguage) {
      throw new Error("Dictionary is not loaded yet");
    }

    if (message.type === "check") {
      const issues: Issue[] = [];
      for (const token of tokenize(message.text)) {
        if (!hunspell.spell(token.word)) {
          issues.push(token);
        }
      }
      self.postMessage({ id: message.id, type: "issues", issues });
      return;
    }

    if (message.type === "suggest") {
      self.postMessage({
        id: message.id,
        type: "suggestions",
        word: message.word,
        suggestions: hunspell.suggest(message.word).slice(0, 6),
      });
      return;
    }

    hunspell.addWord(message.word);
    self.postMessage({ id: message.id, type: "added", word: message.word });
  } catch (error) {
    self.postMessage({
      id: message.id,
      type: "error",
      message: error instanceof Error ? error.message : "Spellcheck failed",
    });
  }
};
