import type { SpellIssue } from "@/lib/hunspell-client";
import type { SpellEngine } from "@/lib/engines";
import { languageByCode, type LanguageCode } from "@/lib/languages";
import { cn } from "@/lib/utils";

type Props = {
  engine: SpellEngine;
  language: LanguageCode;
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
  issues: SpellIssue[];
  activeWord: string | null;
  suggestions: string[];
  suggesting: boolean;
  onSelectIssue: (issue: SpellIssue) => void;
  onReplace: (from: string, to: string) => void;
  onAddWord: (word: string) => void;
  personalWords: string[];
  onRemoveWord: (word: string) => void;
};

export function IssuesPanel({
  engine,
  language,
  status,
  error,
  issues,
  activeWord,
  suggestions,
  suggesting,
  onSelectIssue,
  onReplace,
  onAddWord,
  personalWords,
  onRemoveWord,
}: Props) {
  const current = languageByCode(language);

  if (engine === "browser") {
    return (
      <aside className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-5">
        <h2 className="text-sm font-semibold">Browser engine</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          This page asked for spellcheck (
          <code className="font-mono text-foreground">spellCheck=true</code>,{" "}
          <code className="font-mono text-foreground">lang={language}</code>
          ). That is all JavaScript can see. Chrome does not expose whether
          spellcheck is on, whether it is Basic or Enhanced, or whether{" "}
          <strong className="font-medium text-foreground">
            {current.nativeName}
          </strong>{" "}
          is installed. No red underline usually means the setting or the
          dictionary is missing — we cannot tell which.
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Follow{" "}
          <a href="/chrome" className="font-medium text-foreground underline underline-offset-2">
            Install languages in Chrome
          </a>
          . Use{" "}
          <span className="font-medium text-foreground">Basic spell check</span>
          , not Enhanced — Enhanced sends what you type to Google.
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Switch to Hunspell for the same result on every machine, with a list
          of issues you can click.
        </p>
      </aside>
    );
  }

  return (
    <aside
      className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-5"
      data-testid="hunspell-panel"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Hunspell issues</h2>
        <span className="text-xs text-muted-foreground">
          {status === "ready"
            ? `${issues.length} found`
            : status === "loading"
              ? "Loading"
              : status === "error"
                ? "Error"
                : "Idle"}
        </span>
      </div>

      {status === "loading" ? (
        <p className="text-sm leading-6 text-muted-foreground">
          Loading the {current.nativeName} dictionary into a Web Worker. Letter
          text stays in this browser. Misspelled words get a red squiggle;
          right-click one for suggestions.
        </p>
      ) : null}

      {status === "error" ? (
        <p className="text-sm leading-6 text-destructive">
          {error ?? "Could not start Hunspell."}
        </p>
      ) : null}

      {status === "ready" && issues.length === 0 ? (
        <p className="text-sm leading-6 text-muted-foreground">
          No unknown words in this letter.
        </p>
      ) : null}

      {personalWords.length > 0 ? (
        <div
          className="space-y-2 rounded-lg border border-border bg-muted/40 p-3"
          data-testid="personal-word-list"
        >
          <p className="text-xs font-medium">Saved in this browser</p>
          <p className="text-xs leading-5 text-muted-foreground">
            These sit in this site’s{" "}
            <code className="font-mono text-foreground">localStorage</code> as{" "}
            <code className="font-mono text-foreground">
              lexispell-personal-words
            </code>
            . They are not Chrome’s dictionary.
          </p>
          <ul className="flex flex-col gap-1.5">
            {personalWords.map((word) => (
              <li
                key={word}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="font-[family-name:var(--font-letter)]">
                  {word}
                </span>
                <button
                  type="button"
                  data-testid={`remove-word-${word}`}
                  onClick={() => onRemoveWord(word)}
                  className="text-xs font-medium text-foreground underline-offset-2 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {status === "ready" && issues.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {issues.map((issue) => {
            const selected = activeWord === issue.word;
            return (
              <li key={`${issue.start}-${issue.word}`}>
                <button
                  type="button"
                  onClick={() => onSelectIssue(issue)}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                    selected
                      ? "border-primary bg-muted"
                      : "border-border hover:bg-muted/60",
                  )}
                >
                  <span className="font-[family-name:var(--font-letter)] text-base">
                    {issue.word}
                  </span>
                </button>
                {selected ? (
                  <div className="mt-2 space-y-2 pl-1">
                    {suggesting ? (
                      <p className="text-xs text-muted-foreground">
                        Looking up suggestions…
                      </p>
                    ) : suggestions.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => onReplace(issue.word, suggestion)}
                            className="rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-muted"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No suggestions.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onAddWord(issue.word)}
                      className="text-xs font-medium text-foreground underline-offset-2 hover:underline"
                    >
                      Add “{issue.word}” to this browser’s word list
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </aside>
  );
}
