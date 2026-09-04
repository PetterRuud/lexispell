"use client";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  type EditorThemeClasses,
} from "lexical";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { languageByCode, type LanguageCode } from "@/lib/languages";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const theme: EditorThemeClasses = {
  paragraph: "mb-3 last:mb-0",
};

function onError(error: Error) {
  console.error(error);
}

function LoadSamplePlugin({ text }: { text: string }) {
  const [editor] = useLexicalComposerContext();

  useLayoutEffect(() => {
    editor.update(() => {
      const root = $getRoot();
      root.clear();
      for (const line of text.split("\n")) {
        const paragraph = $createParagraphNode();
        if (line) {
          paragraph.append($createTextNode(line));
        }
        root.append(paragraph);
      }
    });
  }, [editor, text]);

  return null;
}

function EditorSurface({ language }: { language: LanguageCode }) {
  const { sample, placeholder } = languageByCode(language);

  return (
    <LexicalComposer
      key={language}
      initialConfig={{
        namespace: "letter-spellcheck",
        theme,
        onError,
        editorState: null,
      }}
    >
      <div className="relative">
        <RichTextPlugin
          contentEditable={
            <ContentEditable
              spellCheck
              lang={language}
              data-testid="letter-editor"
              className="min-h-72 font-[family-name:var(--font-letter)] text-lg leading-8 text-foreground outline-none"
              aria-placeholder={placeholder}
              placeholder={
                <p className="pointer-events-none absolute top-0 left-0 font-[family-name:var(--font-letter)] text-lg leading-8 text-muted-foreground">
                  {placeholder}
                </p>
              }
            />
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
      </div>
      <LoadSamplePlugin text={sample} />
      <HistoryPlugin />
    </LexicalComposer>
  );
}

export function SpellcheckEditor({ language }: { language: LanguageCode }) {
  const isClient = useIsClient();

  if (!isClient) {
    return <div className="min-h-72" data-testid="letter-editor-loading" />;
  }

  return <EditorSurface language={language} />;
}
