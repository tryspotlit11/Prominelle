"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

/* WAI-ARIA menu-button behaviour, shared by the brand switcher and the
   account menu:

   - button: aria-haspopup="menu", aria-expanded; click / ArrowDown opens and
     focuses the checked (or first) item, ArrowUp opens on the last item
   - menu:   ArrowUp/Down wrap, Home/End jump, Escape closes and returns
     focus to the button, Tab closes and continues the tab order
   - pointer down outside closes

   Items must carry role="menuitem" / "menuitemradio" and tabIndex={-1};
   focus is moved to them programmatically. Escape is stopped here so an
   open menu inside the mobile drawer closes the menu, not the drawer. */

type FocusTarget = "first" | "last" | "checked";

const ITEM_SELECTOR =
  '[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]';

export function useMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pending = useRef<FocusTarget | null>(null);
  const buttonId = useId();
  const menuId = useId();

  const items = useCallback(
    () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [],
      ),
    [],
  );

  const focusAt = useCallback(
    (index: number) => {
      const list = items();
      if (!list.length) return;
      list[(index + list.length) % list.length].focus();
    },
    [items],
  );

  /* Move focus into the menu once it has rendered. */
  useEffect(() => {
    if (!open || !pending.current) return;
    const target = pending.current;
    pending.current = null;
    const list = items();
    if (!list.length) return;
    if (target === "last") list[list.length - 1].focus();
    else if (target === "checked")
      (list.find((el) => el.getAttribute("aria-checked") === "true") ??
        list[0]).focus();
    else list[0].focus();
  }, [open, items]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const show = useCallback((target: FocusTarget = "checked") => {
    pending.current = target;
    setOpen(true);
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  const onButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (open) focusAt(0);
      else show("checked");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (open) focusAt(-1);
      else show("last");
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusAt(index + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusAt(index < 0 ? -1 : index - 1);
        break;
      case "Home":
        e.preventDefault();
        focusAt(0);
        break;
      case "End":
        e.preventDefault();
        focusAt(-1);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        close();
        break;
      case "Tab":
        /* Focus goes back to the button first, so the browser's own Tab
           step continues from there once the menu is gone. */
        close();
        break;
    }
  };

  return {
    open,
    rootRef,
    close,
    buttonProps: {
      id: buttonId,
      ref: buttonRef,
      type: "button" as const,
      "aria-haspopup": "menu" as const,
      "aria-expanded": open,
      "aria-controls": open ? menuId : undefined,
      onClick: () => (open ? close() : show("checked")),
      onKeyDown: onButtonKeyDown,
    },
    menuProps: {
      id: menuId,
      ref: menuRef,
      role: "menu" as const,
      "aria-labelledby": buttonId,
      onKeyDown: onMenuKeyDown,
    },
  };
}
