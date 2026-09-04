import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

for (const lang of ["en", "nb", "nn"]) {
  const dest = join(root, "public", "dictionaries", lang);
  mkdirSync(dest, { recursive: true });
  const src = join(root, "node_modules", `dictionary-${lang}`);
  copyFileSync(join(src, "index.aff"), join(dest, "index.aff"));
  copyFileSync(join(src, "index.dic"), join(dest, "index.dic"));
  copyFileSync(join(src, "license"), join(dest, "license"));
}

const hunspellDest = join(root, "public", "hunspell");
mkdirSync(hunspellDest, { recursive: true });
copyFileSync(
  join(
    root,
    "node_modules",
    "@farscrl",
    "hunspell-wasm",
    "dist",
    "lib",
    "hunspell.web.mjs",
  ),
  join(hunspellDest, "hunspell.web.mjs"),
);
