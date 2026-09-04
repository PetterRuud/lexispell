"use client";

import { useRef, type ReactNode } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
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
  return (
    target.closest("[data-spell-error]")?.getAttribute("data-spell-word") ??
    null
  );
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
  const pendingWord = useRef<string | null>(null);

  if (!enabled) {
    return children;
  }

  return (
    <ContextMenu
      onOpenChange={(open, details) => {
        if (!open) {
          return;
        }
        const fromEvent = wordFromTarget(
          details.event && "target" in details.event
            ? details.event.target
            : null,
        );
        onPickWord(pendingWord.current ?? fromEvent);
      }}
    >
      <ContextMenuTrigger
        className="block w-full select-text"
        onContextMenu={(event) => {
          pendingWord.current = wordFromTarget(event.target);
        }}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent data-testid="spell-context-menu" className="min-w-48">
        {word ? (
          <>
            <ContextMenuGroup>
              <ContextMenuLabel>“{word}”</ContextMenuLabel>
              {suggesting ? (
                <ContextMenuItem disabled>
                  Looking up suggestions…
                </ContextMenuItem>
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
            </ContextMenuGroup>
            <ContextMenuSeparator />
            <ContextMenuGroup>
              <ContextMenuItem onClick={() => onAddWord(word)}>
                Add to dictionary
              </ContextMenuItem>
            </ContextMenuGroup>
          </>
        ) : (
          <ContextMenuGroup>
            <ContextMenuItem disabled>No Hunspell issue here</ContextMenuItem>
          </ContextMenuGroup>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}
