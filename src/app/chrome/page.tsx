import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Install languages in Chrome",
  description:
    "Add Bokmål, Nynorsk, and English to Chrome spell check, and keep text on the device.",
};

export default function ChromeGuidePage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm font-medium text-muted-foreground">
        <Link href="/" className="underline-offset-2 hover:underline">
          ← Back to the editor
        </Link>
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        Install languages in Chrome
      </h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">
        The browser engine only works if this Chrome profile has the dictionary.
        Hunspell does not need these steps.
      </p>

      <section className="mt-10 space-y-3">
        <h2 className="text-lg font-semibold">1. Add the language</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6">
          <li>
            Open{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
              chrome://settings/languages
            </code>
          </li>
          <li>
            Under <strong>Preferred languages</strong>, click{" "}
            <strong>Add languages</strong>
          </li>
          <li>
            Add <strong>Norwegian (Bokmål)</strong>,{" "}
            <strong>Norwegian (Nynorsk)</strong>, and{" "}
            <strong>English (United States)</strong> or{" "}
            <strong>English (United Kingdom)</strong>
          </li>
          <li>Click Add</li>
        </ol>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold">2. Turn on spell check</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6">
          <li>
            Stay on{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
              chrome://settings/languages
            </code>{" "}
            or search Settings for “Spell check”
          </li>
          <li>
            Under <strong>Spell check</strong>, choose{" "}
            <strong>Check for spelling errors when you type text on web
            pages</strong>
          </li>
          <li>
            Select <strong>Basic spell check</strong>
          </li>
          <li>
            Enable Bokmål, Nynorsk, and English in the list under the checker
          </li>
        </ol>
        <p className="text-sm leading-6 text-muted-foreground">
          Some Chrome builds put the toggles under{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
            chrome://settings/spellCheck
          </code>
          . Restart Chrome if a new language does not appear.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold">
          The app cannot tell if Chrome spellcheck is on
        </h2>
        <p className="text-sm leading-7 text-muted-foreground">
          There is no web API for this.{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            element.spellcheck
          </code>{" "}
          only reflects the HTML attribute we set — “please check this field” —
          not Settings → Spell check, not Basic vs Enhanced, and not which
          language packs are installed. Pages also cannot list misspelled
          words or read suggestions from the native checker. Chrome blocks
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            chrome://
          </code>{" "}
          links from websites, so we cannot deep-link into that toggle either.
        </p>
        <p className="text-sm leading-7 text-muted-foreground">
          Timing tricks against{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            ::spelling-error
          </code>{" "}
          are treated as a privacy leak (they can probe the user’s dictionary).
          Do not use them. If you need a known-on checker, use Hunspell.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold">Do not use Enhanced spell check</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">Enhanced spell check</strong>{" "}
          uses the same checker as Google Search. Chrome sends the text you
          type to Google. That breaks a “nothing leaves our infra” rule.
          <strong className="text-foreground"> Basic spell check</strong> uses
          dictionaries on the device.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold">Windows, macOS, Linux</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>
            <strong className="text-foreground">Windows:</strong> Settings →
            Time & language → Language & region. Add Norwegian and English
            packs. Chrome often uses those dictionaries.
          </li>
          <li>
            <strong className="text-foreground">macOS:</strong> System Settings
            → Keyboard → Text Input → Edit… → add Bokmål, Nynorsk, English.
          </li>
          <li>
            <strong className="text-foreground">Linux (Debian/Ubuntu):</strong>{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
              sudo apt install hunspell-nb hunspell-nn hunspell-en-us
            </code>
          </li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold">Edge and Firefox</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>
            <strong className="text-foreground">Edge:</strong>{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8em] text-foreground">
              edge://settings/languages
            </code>{" "}
            — same idea as Chrome. Use the local checker, not Microsoft Editor
            cloud.
          </li>
          <li>
            <strong className="text-foreground">Firefox:</strong> Settings →
            General → Language. Enable “Check your spelling as you type” and
            install dictionary add-ons for nb, nn, and en. Firefox usually
            honours the editor <code className="font-mono">lang</code> attribute
            more reliably than Chrome.
          </li>
        </ul>
      </section>
    </main>
  );
}
