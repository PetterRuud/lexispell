"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export type SpellMenuState = {
  open: boolean;
  x: number;
  y: number;
  word: string | null;
};

type Props = {
  enabled: boolean;
  menu: SpellMenuState;
  suggestions: string[];
  suggesting: boolean;
  children: ReactNode;
  onContextMenu: (event: MouseEvent) => void;
  onClose: () => void;
  onReplace: (from: string, to: string) => void;
  onAddWord: (word: string) => void;
};

const panelClass =
  "z-50 min-w-48 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10";
const itemClass =
  "relative flex w-full cursor-default items-center rounded-md px-1.5 py-1 text-left text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50";
const labelClass = "px-1.5 py-1 text-xs font-medium text-muted-foreground";

export function wordFromTarget(target: EventTarget | null) {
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
  menu,
  suggestions,
  suggesting,
  children,
  onContextMenu,
  onClose,
  onReplace,
  onAddWord,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu?.open) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        panelRef.current?.contains(event.target)
      ) {
        return;
      }
      onClose();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menu?.open, onClose]);

  const panel =
    enabled && menu?.open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            role="menu"
            data-testid="spell-context-menu"
            className={cn(panelClass)}
            style={{
              position: "fixed",
              left: Math.min(menu.x, window.innerWidth - 220),
              top: Math.min(menu.y, window.innerHeight - 240),
            }}
          >
            {menu.word ? (
              <>
                <div className={labelClass}>“{menu.word}”</div>
                {suggesting ? (
                  <div className={cn(itemClass, "opacity-50")}>
                    Looking up suggestions…
                  </div>
                ) : suggestions.length > 0 ? (
                  suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      role="menuitem"
                      className={itemClass}
                      onClick={() => {
                        onReplace(menu.word!, suggestion);
                        onClose();
                      }}
                    >
                      {suggestion}
                    </button>
                  ))
                ) : (
                  <div className={cn(itemClass, "opacity-50")}>
                    No suggestions
                  </div>
                )}
                <div className="-mx-1 my-1 h-px bg-border" />
                <button
                  type="button"
                  role="menuitem"
                  className={itemClass}
                  onClick={() => {
                    onAddWord(menu.word!);
                    onClose();
                  }}
                >
                  Add to this language
                </button>
              </>
            ) : (
              <div className={cn(itemClass, "opacity-50")}>
                No Hunspell issue here
              </div>
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <div onContextMenu={enabled ? onContextMenu : undefined}>
      {children}
      {panel}
    </div>
  );
}
