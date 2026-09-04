# Lexical browser spellcheck

A small React + Lexical demo that uses the **browser’s built-in spellchecker** and switches language with the `lang` attribute.

```tsx
<ContentEditable spellCheck lang="nb-NO" />
```

This is the cheap path: no third-party service, no letter text leaves the machine. It only works if the user’s browser or OS has that dictionary installed.

## Languages

| Incoming code | BCP-47 on `lang` | Dictionary the browser should use |
| --- | --- | --- |
| `no-NB` | `nb-NO` | Norwegian Bokmål |
| `NO-NY` | `nn-NO` | Norwegian Nynorsk |
| `en` | `en` | English |

In a real letter flow you already know the language. Set `lang` from that metadata. This demo does the same with three buttons.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43147](http://127.0.0.1:43147).

Each language loads a short sample with one typo (`somerfest`, `somarfest`, `Saterday`). Right-click a red underline for suggestions.

## If nothing is underlined

The browser does not have that language pack.

- **Chrome / Edge:** Settings → Languages. Add Norwegian Bokmål, Norwegian Nynorsk, or English, and enable spellcheck.
- **Firefox:** often honours `lang` more reliably once the dictionary is installed.
- **macOS / Windows:** the OS dictionary also matters.

Changing `lang` on an existing contenteditable is flaky in some browsers. This demo remounts the editor when the language changes so Chromium re-evaluates spellcheck.

## What this does not do

- It does not guarantee Bokmål or Nynorsk for every user.
- It does not give you a list of misspellings in JavaScript.
- It does not let you add a shared domain word list.

If you need the same results for every user, with no data leaving your infra, run Hunspell (or Hunspell WASM) in a worker or on your own API instead.
