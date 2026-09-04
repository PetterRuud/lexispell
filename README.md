# Lexical spellcheck POC

React + Lexical letter editor with **two engines** for Bokmål (`nb-NO`), Nynorsk (`nn-NO`), and English (`en`). Language is chosen from letter metadata, not detected.

| Engine | How it works | Leaves the machine? |
| --- | --- | --- |
| **Browser** | `<ContentEditable spellCheck lang="nb-NO" />` | No, if you use Chrome **Basic** spell check |
| **Hunspell** | Hunspell 1.7.3 compiled to WASM, in a Web Worker, with `.aff` / `.dic` for that language | No. Dictionaries are served from this app |

Hunspell is the one you can ship to every user. Native spellcheck is the cheap fallback.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43147](http://127.0.0.1:43147).

`npm install` copies Hunspell dictionaries into `public/dictionaries/` and the WASM glue into `public/hunspell/`.

Each language loads a sample with one typo: `somerfest`, `somarfest`, `Saterday`.

## Install languages in Chrome

The browser engine only underlines words if **this Chrome profile** has that dictionary. Hunspell does not need this.

### 1. Add the language

1. Open `chrome://settings/languages`
2. Under **Preferred languages**, click **Add languages**
3. Add:
   - Norwegian (Bokmål)
   - Norwegian (Nynorsk)
   - English (United States) and/or English (United Kingdom)
4. Click **Add**

### 2. Turn on spell check

1. Stay on `chrome://settings/languages`, or search Settings for “Spell check”
2. Enable **Check for spelling errors when you type text on web pages**
3. Choose **Basic spell check**
4. Enable Bokmål, Nynorsk, and English in the list under Spell check

Some Chrome versions put the toggles at `chrome://settings/spellCheck`. Restart Chrome if a new language does not show up.

### You cannot detect if Chrome spellcheck is on

A web page cannot read that setting.

- `element.spellcheck` is only the HTML hint we set (`true` / `false`). It does not mean Chrome’s Spell check toggle is on, or that Bokmål/Nynorsk is installed.
- There is no API to list native misspellings or suggestions.
- Websites cannot open `chrome://settings/languages` for the user.
- Probing `::spelling-error` with timing is a known dictionary leak. Browsers are closing it; do not ship it.

If you need “is checking actually happening?”, use Hunspell. That engine is on because you loaded it.

### Do not use Enhanced spell check

**Enhanced spell check** uses Google Search’s checker. Chrome **sends the text you type to Google**. That is not acceptable if letter text must stay in your infra.

**Basic spell check** uses dictionaries on the device.

### OS packs Chrome often reuses

- **Windows:** Settings → Time & language → Language & region → add Norwegian and English language packs
- **macOS:** System Settings → Keyboard → Text Input → Edit… → add Bokmål, Nynorsk, English
- **Linux (Debian/Ubuntu):**

```bash
sudo apt install hunspell-nb hunspell-nn hunspell-en-us
```

### Edge and Firefox

- **Edge:** `edge://settings/languages` — same idea. Use the local checker, not Microsoft Editor cloud.
- **Firefox:** Settings → General → Language. Enable “Check your spelling as you type” and install nb / nn / en dictionaries. Firefox usually honours `lang` more reliably than Chrome.

The same guide is in the app at `/chrome`.

## Hunspell engine

- Worker loads `/hunspell/hunspell.web.mjs` (Hunspell 1.7.3 WASM)
- Then loads `/dictionaries/{en|nb|nn}/index.aff` and `index.dic`
- Tokenizes Unicode letters (including `æøå`)
- Checks every word; misspellings get a red squiggle in the editor
- Right-click a squiggle (shadcn context menu) or use the issues panel for suggestions
- “Add to this language” stores extra words per language in this origin’s `localStorage` under `lexispell-personal-words` (`{ "nb-NO": ["…"], "nn-NO": ["…"], "en": ["…"] }`). Remove them from the Hunspell panel, or delete that key in DevTools. This is not Chrome’s own dictionary. A word saved in Bokmål is still unknown in Nynorsk and English.

`dictionary-nb` and `dictionary-nn` are **GPL-2.0** (Norwegian Hunspell project via [wooorm/dictionaries](https://github.com/wooorm/dictionaries)). Get legal to review before you embed them in a proprietary product. `dictionary-en` is MIT/BSD.

## Map your codes

| Incoming | `lang` / dictionary |
| --- | --- |
| `no-NB` | `nb-NO` / `nb` |
| `NO-NY` | `nn-NO` / `nn` |
| `en` | `en` (US in this demo) |

## What this is not

- Not language detection
- Browser mode cannot give you a JS list of misspellings
- Native quality depends on the user’s installed packs
- Norwegian Hunspell dictionaries are GPL
