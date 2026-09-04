"use client";

import { useState } from "react";
import { SpellcheckEditor } from "@/components/spellcheck-editor";
import { languageByCode, languages, type LanguageCode } from "@/lib/languages";
import { cn } from "@/lib/utils";

export default function Home() {
  const [language, setLanguage] = useState<LanguageCode>("nb-NO");
  const current = languageByCode(language);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Lexical + browser spellcheck
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-pretty sm:text-4xl">
          Same letter editor, language from the letter
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          The editor is a Lexical{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            ContentEditable
          </code>{" "}
          with{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            spellCheck
          </code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            lang=&quot;{language}&quot;
          </code>
          . Pick the language you already know from the letter. The browser
          uses that dictionary if it is installed.
        </p>
      </header>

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
          Your incoming code{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            {current.yourCode}
          </code>{" "}
          maps to BCP-47{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
            {current.code}
          </code>
          . Switching language reloads a short sample with a typo.
        </p>
      </div>

      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            data-testid="editor-lang"
            className="font-mono text-muted-foreground"
          >
            {`<ContentEditable spellCheck lang="${language}" />`}
          </span>
          <span
            data-testid="editor-language-name"
            className="rounded-full bg-muted px-2.5 py-1 font-medium"
          >
            {current.nativeName}
          </span>
        </div>
        <SpellcheckEditor language={language} />
      </section>

      <aside className="space-y-2 text-sm leading-6 text-muted-foreground">
        <p>
          Right-click a red underline for suggestions. Each sample has one
          obvious typo: <em>somerfest</em>, <em>somarfest</em>, or{" "}
          <em>Saterday</em>.
        </p>
        <p>
          No underline usually means this browser or OS does not have that
          dictionary. Chrome: Settings → Languages. Firefox is often better at
          honouring <code className="font-mono text-foreground">lang</code>.
        </p>
      </aside>
    </main>
  );
}
