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
  HISTORY_MERGE_TAG,
  type EditorThemeClasses,
  type LexicalEditor,
} from "lexical";
import {
  useLayoutEffect,
  useSyncExternalStore,
  type MutableRefObject,
} from "react";
import {
  SPELL_MARKS_TAG,
  SpellErrorPlugin,
} from "@/components/spell-error-plugin";
import type { SpellEngine } from "@/lib/engines";
import { languageByCode, type LanguageCode } from "@/lib/languages";
import { SpellErrorNode } from "@/nodes/spell-error-node";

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

export type EditorApi = {
  getText: () => string;
  replaceWord: (from: string, to: string) => boolean;
  subscribe: (onText: (text: string) => void) => () => void;
};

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

function EditorApiPlugin({
  apiRef,
}: {
  apiRef: MutableRefObject<EditorApi | null>;
}) {
  const [editor] = useLexicalComposerContext();

  useLayoutEffect(() => {
    apiRef.current = createEditorApi(editor);
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, editor]);

  return null;
}

function createEditorApi(editor: LexicalEditor): EditorApi {
  return {
    getText: () =>
      editor.getEditorState().read(() => $getRoot().getTextContent()),
    replaceWord: (from, to) => {
      let replaced = false;
      editor.update(() => {
        for (const node of $getRoot().getAllTextNodes()) {
          const text = node.getTextContent();
          const index = text.indexOf(from);
          if (index === -1) {
            continue;
          }
          node.setTextContent(
            `${text.slice(0, index)}${to}${text.slice(index + from.length)}`,
          );
          replaced = true;
          break;
        }
      });
      return replaced;
    },
    subscribe: (onText) =>
      editor.registerUpdateListener(({ editorState, tags }) => {
        if (tags.has(SPELL_MARKS_TAG) || tags.has(HISTORY_MERGE_TAG)) {
          return;
        }
        editorState.read(() => {
          onText($getRoot().getTextContent());
        });
      }),
  };
}

function EditorSurface({
  language,
  engine,
  apiRef,
  misspelledWords,
}: {
  language: LanguageCode;
  engine: SpellEngine;
  apiRef: MutableRefObject<EditorApi | null>;
  misspelledWords: Set<string>;
}) {
  const { sample, placeholder } = languageByCode(language);

  return (
    <LexicalComposer
      key={language}
      initialConfig={{
        namespace: "letter-spellcheck",
        theme,
        onError,
        editorState: null,
        nodes: [SpellErrorNode],
      }}
    >
      <div className="relative" data-spell-engine={engine}>
        <RichTextPlugin
          contentEditable={
            <ContentEditable
              spellCheck={engine === "browser"}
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
      <EditorApiPlugin apiRef={apiRef} />
      <SpellErrorPlugin words={misspelledWords} />
      <HistoryPlugin />
    </LexicalComposer>
  );
}

export function SpellcheckEditor({
  language,
  engine,
  apiRef,
  misspelledWords,
}: {
  language: LanguageCode;
  engine: SpellEngine;
  apiRef: MutableRefObject<EditorApi | null>;
  misspelledWords: Set<string>;
}) {
  const isClient = useIsClient();

  if (!isClient) {
    return <div className="min-h-72" data-testid="letter-editor-loading" />;
  }

  return (
    <EditorSurface
      language={language}
      engine={engine}
      apiRef={apiRef}
      misspelledWords={misspelledWords}
    />
  );
}
