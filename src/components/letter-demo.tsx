"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { IssuesPanel } from "@/components/issues-panel";
import {
  SpellContextMenu,
  wordFromTarget,
  type SpellMenuState,
} from "@/components/spell-context-menu";
import {
  SpellcheckEditor,
  type EditorApi,
} from "@/components/spellcheck-editor";
import { engines, type SpellEngine } from "@/lib/engines";
import {
  HunspellClient,
  readPersonalWords,
  type SpellIssue,
} from "@/lib/hunspell-client";
import { languageByCode, languages, type LanguageCode } from "@/lib/languages";
import { cn } from "@/lib/utils";

const noMisspellings = new Set<string>();

function sameIssues(left: SpellIssue[], right: SpellIssue[]) {
  if (left.length !== right.length) {
    return false;
  }
  return left.every((item, index) => {
    const other = right[index];
    return (
      item.word === other.word &&
      item.start === other.start &&
      item.end === other.end
    );
  });
}

export function LetterDemo() {
  const [language, setLanguage] = useState<LanguageCode>("nb-NO");
  const [engine, setEngine] = useState<SpellEngine>("browser");
  const [loadedLanguage, setLoadedLanguage] = useState<LanguageCode | null>(
    null,
  );
  const [failedLanguage, setFailedLanguage] = useState<LanguageCode | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<SpellIssue[]>([]);
  const [activeWord, setActiveWord] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggesting, setSuggesting] = useState(false);
  const [menu, setMenu] = useState<SpellMenuState>({
    open: false,
    x: 0,
    y: 0,
    word: null,
  });
  const [personalWords, setPersonalWords] = useState<string[]>([]);
  const apiRef = useRef<EditorApi | null>(null);
  const clientRef = useRef<HunspellClient | null>(null);
  const checkTimer = useRef<number | null>(null);
  const checkGeneration = useRef(0);
  const current = languageByCode(language);
  const status =
    engine !== "hunspell"
      ? "idle"
      : failedLanguage === language
        ? "error"
        : loadedLanguage === language
          ? "ready"
          : "loading";
  const misspelledWords = useMemo(() => {
    if (engine !== "hunspell" || status !== "ready") {
      return noMisspellings;
    }
    return new Set(issues.map((issue) => issue.word));
  }, [engine, issues, status]);

  useEffect(() => {
    setPersonalWords(readPersonalWords(language));
  }, [language]);

  useEffect(() => {
    return () => {
      clientRef.current?.dispose();
      clientRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (engine === "hunspell") {
      return;
    }
    setMenu({ open: false, x: 0, y: 0, word: null });
    setActiveWord(null);
    setSuggestions([]);
    setSuggesting(false);
  }, [engine]);

  useEffect(() => {
    if (engine !== "hunspell") {
      return;
    }

    let cancelled = false;
    const client = clientRef.current ?? new HunspellClient();
    clientRef.current = client;

    client
      .load(language)
      .then(() => {
        if (cancelled) {
          return;
        }
        setLoadedLanguage(language);
        setFailedLanguage(null);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setFailedLanguage(language);
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load Hunspell",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [engine, language]);

  useEffect(() => {
    if (engine !== "hunspell" || status !== "ready") {
      return;
    }
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    const attach = () => {
      const api = apiRef.current;
      if (!api) {
        if (!cancelled) {
          window.requestAnimationFrame(attach);
        }
        return;
      }
      const runCheck = (text: string) => {
        const generation = ++checkGeneration.current;
        clientRef.current
          ?.check(text)
          .then((next) => {
            if (cancelled || generation !== checkGeneration.current) {
              return;
            }
            setIssues((current) => (sameIssues(current, next) ? current : next));
          })
          .catch((checkError: unknown) => {
            if (!cancelled) {
              setError(
                checkError instanceof Error
                  ? checkError.message
                  : "Check failed",
              );
            }
          });
      };
      runCheck(api.getText());
      unsubscribe = api.subscribe((text) => {
        if (checkTimer.current) {
          window.clearTimeout(checkTimer.current);
        }
        checkTimer.current = window.setTimeout(() => {
          runCheck(text);
        }, 250);
      });
    };

    attach();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [engine, language, status]);

  async function loadSuggestions(word: string) {
    setSuggestions([]);
    setSuggesting(true);
    try {
      setSuggestions((await clientRef.current?.suggest(word)) ?? []);
    } catch (suggestError) {
      setSuggestions([]);
      setError(
        suggestError instanceof Error
          ? suggestError.message
          : "Could not load suggestions",
      );
    } finally {
      setSuggesting(false);
    }
  }

  async function onSelectIssue(issue: SpellIssue) {
    setActiveWord(issue.word);
    await loadSuggestions(issue.word);
  }

  function onEditorContextMenu(event: MouseEvent) {
    event.preventDefault();
    const word = wordFromTarget(event.target);
    setMenu({ open: true, x: event.clientX, y: event.clientY, word });
    setActiveWord(word);
    if (word) {
      void loadSuggestions(word);
    } else {
      setSuggestions([]);
      setSuggesting(false);
    }
  }

  const closeMenu = useCallback(() => {
    setMenu((currentMenu) => ({ ...currentMenu, open: false }));
  }, []);

  function onReplace(from: string, to: string) {
    apiRef.current?.replaceWord(from, to);
    setActiveWord(null);
    setSuggestions([]);
    closeMenu();
  }

  async function onAddWord(word: string) {
    await clientRef.current?.add(word, language);
    setPersonalWords(readPersonalWords(language));
    const text = apiRef.current?.getText() ?? "";
    setIssues((await clientRef.current?.check(text)) ?? []);
    setActiveWord(null);
    setSuggestions([]);
  }

  async function onRemoveWord(word: string) {
    await clientRef.current?.remove(word, language);
    setPersonalWords(readPersonalWords(language));
    const text = apiRef.current?.getText() ?? "";
    setIssues((await clientRef.current?.check(text)) ?? []);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Lexical spellcheck POC
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-pretty sm:text-4xl">
          Same letter, two engines
        </h1>
        <p className="max-w-3xl text-base leading-7 text-muted-foreground">
          Language comes from the letter. Compare the browser’s built-in
          checker with Hunspell compiled to WASM, running in a Web Worker.
          Nothing is sent to a third-party API.{" "}
          <a href="/chrome" className="font-medium text-foreground underline underline-offset-2">
            Install languages in Chrome
          </a>
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">Letter language</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Letter language">
            {languages.map((item) => {
              const selected = item.code === language;
              return (
                <button
                  key={item.code}
                  type="button"
                  data-testid={`language-${item.code}`}
                  aria-pressed={selected}
                  onClick={() => setLanguage(item.code)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors",
                    selected
                      ? "border-transparent bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted",
                  )}
                >
                  <span>{item.label}</span>
                  <span className={selected ? "opacity-80" : "text-muted-foreground"}>
                    {item.code}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-sm text-muted-foreground">
            Incoming{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
              {current.yourCode}
            </code>{" "}
            →{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
              {current.code}
            </code>
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">Engine</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Spellcheck engine">
            {engines.map((item) => {
              const selected = item.id === engine;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`engine-${item.id}`}
                  aria-pressed={selected}
                  onClick={() => setEngine(item.id)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors",
                    selected
                      ? "border-transparent bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="text-sm text-muted-foreground">
            {engine === "browser"
              ? "Uses ContentEditable spellCheck and lang. Needs a dictionary on this device."
              : "Hunspell in a worker. Red squiggles and right-click suggestions stay on this machine."}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span data-testid="editor-lang" className="font-mono text-muted-foreground">
              {engine === "browser"
                ? `<ContentEditable spellCheck lang="${language}" />`
                : `<ContentEditable spellCheck={false} lang="${language}" />`}
            </span>
            <span
              data-testid="editor-language-name"
              className="rounded-full bg-muted px-2.5 py-1 font-medium"
            >
              {current.nativeName}
            </span>
          </div>
          <SpellContextMenu
            enabled={engine === "hunspell"}
            menu={menu}
            suggestions={suggestions}
            suggesting={suggesting}
            onContextMenu={onEditorContextMenu}
            onClose={closeMenu}
            onReplace={onReplace}
            onAddWord={onAddWord}
          >
            <SpellcheckEditor
              language={language}
              engine={engine}
              apiRef={apiRef}
              misspelledWords={misspelledWords}
            />
          </SpellContextMenu>
        </section>
        <IssuesPanel
          engine={engine}
          language={language}
          status={status}
          error={error}
          issues={issues}
          activeWord={activeWord}
          suggestions={suggestions}
          suggesting={suggesting}
          onSelectIssue={onSelectIssue}
          onReplace={onReplace}
          onAddWord={onAddWord}
          personalWords={personalWords}
          onRemoveWord={onRemoveWord}
        />
      </div>
    </div>
  );
}
