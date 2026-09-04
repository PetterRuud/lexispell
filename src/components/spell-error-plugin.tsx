"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createTextNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  HISTORY_MERGE_TAG,
  type TextNode,
} from "lexical";
import { useLayoutEffect } from "react";
import { tokenize } from "@/lib/tokenize";
import {
  $createSpellErrorNode,
  $isSpellErrorNode,
} from "@/nodes/spell-error-node";

export const SPELL_MARKS_TAG = "spell-marks";

function $isExactMiss(node: TextNode, words: Set<string>) {
  const text = node.getTextContent();
  const tokens = tokenize(text);
  return (
    tokens.length === 1 &&
    tokens[0].start === 0 &&
    tokens[0].end === text.length &&
    words.has(tokens[0].word)
  );
}

function $spellMarksAreCurrent(words: Set<string>) {
  for (const node of $getRoot().getAllTextNodes()) {
    if ($isSpellErrorNode(node)) {
      if (!$isExactMiss(node, words)) {
        return false;
      }
      continue;
    }
    if (tokenize(node.getTextContent()).some((token) => words.has(token.word))) {
      return false;
    }
  }
  return true;
}

function $pointOffset(key: string, offset: number) {
  let seen = 0;
  for (const node of $getRoot().getAllTextNodes()) {
    if (node.getKey() === key) {
      return seen + offset;
    }
    seen += node.getTextContentSize();
  }
  return null;
}

function $pointFromOffset(offset: number) {
  let seen = 0;
  const nodes = $getRoot().getAllTextNodes();
  for (const node of nodes) {
    const size = node.getTextContentSize();
    if (offset <= seen + size) {
      return { key: node.getKey(), offset: offset - seen };
    }
    seen += size;
  }
  const last = nodes.at(-1);
  if (!last) {
    return null;
  }
  return { key: last.getKey(), offset: last.getTextContentSize() };
}

function $saveSelectionOffsets() {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) {
    return null;
  }
  const anchor = $pointOffset(selection.anchor.key, selection.anchor.offset);
  const focus = $pointOffset(selection.focus.key, selection.focus.offset);
  if (anchor == null || focus == null) {
    return null;
  }
  return { anchor, focus };
}

function $restoreSelectionOffsets(
  saved: { anchor: number; focus: number } | null,
) {
  if (!saved) {
    return;
  }
  const anchor = $pointFromOffset(saved.anchor);
  const focus = $pointFromOffset(saved.focus);
  const selection = $getSelection();
  if (!anchor || !focus || !$isRangeSelection(selection)) {
    return;
  }
  selection.anchor.set(anchor.key, anchor.offset, "text");
  selection.focus.set(focus.key, focus.offset, "text");
}

function $highlightTextNode(node: TextNode, words: Set<string>) {
  const text = node.getTextContent();
  const misses = tokenize(text).filter((token) => words.has(token.word));
  if (misses.length === 0) {
    return;
  }

  let target = node;
  for (let index = misses.length - 1; index >= 0; index -= 1) {
    const { start, end } = misses[index];
    const pieces = target.splitText(start, end);
    const miss = start === 0 ? pieces[0] : pieces[1];
    if (miss && !$isSpellErrorNode(miss)) {
      miss.replace($createSpellErrorNode(miss.getTextContent()));
    }
    if (start > 0) {
      target = pieces[0];
    }
  }
}

function $applySpellErrors(words: Set<string>) {
  const saved = $saveSelectionOffsets();

  for (const node of $getRoot().getAllTextNodes()) {
    if ($isSpellErrorNode(node) && !$isExactMiss(node, words)) {
      node.replace($createTextNode(node.getTextContent()));
    }
  }

  if (words.size > 0) {
    for (const node of $getRoot().getAllTextNodes()) {
      if (!node.isAttached() || !$isTextNode(node) || $isSpellErrorNode(node)) {
        continue;
      }
      $highlightTextNode(node, words);
    }
  }

  $restoreSelectionOffsets(saved);
}

export function SpellErrorPlugin({ words }: { words: Set<string> }) {
  const [editor] = useLexicalComposerContext();

  useLayoutEffect(() => {
    const sync = () => {
      if (editor.isComposing() && words.size > 0) {
        return false;
      }

      let dirty = false;
      editor.getEditorState().read(() => {
        dirty = !$spellMarksAreCurrent(words);
      });
      if (!dirty) {
        return true;
      }

      editor.update(
        () => {
          $applySpellErrors(words);
        },
        { tag: [HISTORY_MERGE_TAG, SPELL_MARKS_TAG] },
      );
      return true;
    };

    sync();

    const unregister = editor.registerUpdateListener(({ tags }) => {
      if (tags.has(SPELL_MARKS_TAG) || tags.has(HISTORY_MERGE_TAG)) {
        return;
      }
      sync();
    });

    if (editor.isComposing() && words.size > 0) {
      const root = editor.getRootElement();
      const onCompositionEnd = () => {
        sync();
      };
      root?.addEventListener("compositionend", onCompositionEnd);
      return () => {
        unregister();
        root?.removeEventListener("compositionend", onCompositionEnd);
      };
    }

    return unregister;
  }, [editor, words]);

  return null;
}
