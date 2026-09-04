"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createTextNode,
  $getRoot,
  $isTextNode,
  HISTORY_MERGE_TAG,
  type TextNode,
} from "lexical";
import { useEffect, useRef } from "react";
import { tokenize } from "@/lib/tokenize";
import {
  $createSpellErrorNode,
  $isSpellErrorNode,
} from "@/nodes/spell-error-node";

function wordsKey(words: Set<string>) {
  return Array.from(words).sort().join("\0");
}

function $highlightTextNode(node: TextNode, words: Set<string>) {
  const text = node.getTextContent();
  const misses = tokenize(text).filter((token) => words.has(token.word));
  if (misses.length === 0) {
    return;
  }

  const parts: { text: string; error: boolean }[] = [];
  let cursor = 0;
  for (const token of misses) {
    if (token.start > cursor) {
      parts.push({ text: text.slice(cursor, token.start), error: false });
    }
    parts.push({ text: token.word, error: true });
    cursor = token.end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), error: false });
  }

  const created = parts
    .filter((part) => part.text.length > 0)
    .map((part) =>
      part.error ? $createSpellErrorNode(part.text) : $createTextNode(part.text),
    );
  if (created.length === 0) {
    return;
  }

  const [first, ...rest] = created;
  node.replace(first);
  let previous = first;
  for (const next of rest) {
    previous.insertAfter(next);
    previous = next;
  }
}

function $applySpellErrors(words: Set<string>) {
  for (const node of $getRoot().getAllTextNodes()) {
    if ($isSpellErrorNode(node)) {
      node.replace($createTextNode(node.getTextContent()));
    }
  }

  if (words.size === 0) {
    return;
  }

  for (const node of $getRoot().getAllTextNodes()) {
    if (!node.isAttached() || !$isTextNode(node) || $isSpellErrorNode(node)) {
      continue;
    }
    $highlightTextNode(node, words);
  }
}

export function SpellErrorPlugin({ words }: { words: Set<string> }) {
  const [editor] = useLexicalComposerContext();
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    const key = wordsKey(words);
    if (lastKey.current === key) {
      return;
    }
    lastKey.current = key;
    if (editor.isComposing()) {
      return;
    }

    editor.update(
      () => {
        $applySpellErrors(words);
      },
      { tag: HISTORY_MERGE_TAG },
    );
  }, [editor, words]);

  useEffect(() => {
    return () => {
      lastKey.current = null;
    };
  }, [editor]);

  return null;
}
