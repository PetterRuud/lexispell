"use client";

import { flushSync } from "react-dom";
import type { ReactNode } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

type Props = {
  enabled: boolean;
  word: string | null;
  suggestions: string[];
  suggesting: boolean;
  children: ReactNode;
  onPickWord: (word: string | null) => void;
  onReplace: (from: string, to: string) => void;
  onAddWord: (word: string) => void;
};

function wordFromTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return null;
  }
  return target.closest("[data-spell-error]")?.getAttribute("data-spell-word") ?? null;
}

export function SpellContextMenu({
  enabled,
  word,
  suggestions,
  suggesting,
  children,
  onPickWord,
  onReplace,
  onAddWord,
}: Props) {
  if (!enabled) {
    return children;
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger
        className="block w-full select-text"
        onContextMenu={(event) => {
          const next = wordFromTarget(event.target);
          flushSync(() => {
            onPickWord(next);
          });
        }}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent data-testid="spell-context-menu" className="min-w-48">
        {word ? (
          <>
            <ContextMenuLabel>“{word}”</ContextMenuLabel>
            {suggesting ? (
              <ContextMenuItem disabled>Looking up suggestions…</ContextMenuItem>
            ) : suggestions.length > 0 ? (
              suggestions.map((suggestion) => (
                <ContextMenuItem
                  key={suggestion}
                  onClick={() => onReplace(word, suggestion)}
                >
                  {suggestion}
                </ContextMenuItem>
              ))
            ) : (
              <ContextMenuItem disabled>No suggestions</ContextMenuItem>
            )}
            <ContextMenuSeparator />
            <ContextMenuItem onClick={() => onAddWord(word)}>
              Add to dictionary
            </ContextMenuItem>
          </>
        ) : (
          <ContextMenuItem disabled>No Hunspell issue here</ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}
