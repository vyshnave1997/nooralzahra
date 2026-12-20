'use client';

import { useEffect } from 'react';

let locks = 0; // the chat and the booking form can both be open

/**
 * Keeps the page still while a panel is open: only scrollable areas inside `inside` (a CSS selector) move.
 * Hiding the page's scrollbar isn't enough, because the template's smooth scrolling (Lenis, listening on window)
 * moves the page itself on every wheel turn. Styles: `html.nz-scroll-lock` in noor-theme.css.
 */
export function useScrollLock(open: boolean, inside: string) {
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    if (locks === 0) root.style.setProperty('--nz-scrollbar', `${window.innerWidth - root.clientWidth}px`); // no sideways jump
    locks += 1;
    root.classList.add('nz-scroll-lock');

    const keepStill = (e: Event) => {
      e.stopPropagation();
      if ((e as WheelEvent).ctrlKey) return; // zooming
      for (let el = e.target as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
        if (el.closest(inside) && el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
      }
      if (e.cancelable) e.preventDefault();
    };
    document.addEventListener('wheel', keepStill, { passive: false });
    document.addEventListener('touchmove', keepStill, { passive: false });
    return () => {
      locks -= 1;
      if (locks === 0) root.classList.remove('nz-scroll-lock');
      document.removeEventListener('wheel', keepStill);
      document.removeEventListener('touchmove', keepStill);
    };
  }, [open, inside]);
}
