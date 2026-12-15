import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import {
  currentIndex,
  getEntry,
  saveTrail,
  setEntry,
  type TrailEntry,
} from '@/utils/page-trail';

/** Put on an element that scrolls by itself inside the page (CustomTable). */
export const SCROLL_AREA_ATTR = 'data-scroll-area';

/** How long to wait for a page's rows before giving up on its position. */
const RESTORE_WAIT_MS = 10_000;

const tablesIn = (page: HTMLElement) =>
  Array.from(page.querySelectorAll<HTMLElement>(`[${SCROLL_AREA_ATTR}]`));

/** Scrolls as far as the content allows; true once everything is in place. */
function applyScroll(page: HTMLElement, { page: top, tables }: TrailEntry) {
  const areas = tablesIn(page);
  const reach = (el: HTMLElement | undefined, to: number) => {
    if (!to) return true;
    if (!el) return false;
    el.scrollTop = to;
    return Math.abs(el.scrollTop - to) <= 1;
  };
  const tablesDone = tables.map((to, i) => reach(areas[i], to));
  return reach(page, top) && tablesDone.every(Boolean);
}

/**
 * Scroll positions for the whole app; the returned ref goes on the element
 * that scrolls the page (React Router's ScrollRestoration only does window).
 *
 * Going back or forward, or reloading, lands where the page was left, once
 * its rows are loaded. Opening another page starts at its top. Changing a
 * filter or tab on the same page doesn't move anything.
 */
export function useScrollMemory() {
  const ref = useRef<HTMLDivElement>(null);
  const restoring = useRef(false);
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const page = ref.current;
    if (!page) return undefined;

    const index = currentIndex();
    const known = getEntry(index);
    const { key, pathname } = location;

    if (known?.key !== key || known.pathname !== pathname) {
      const from = navigationType === 'REPLACE' ? known : getEntry(index - 1);
      if (navigationType !== 'POP' && from?.pathname !== pathname) {
        page.scrollTop = 0;
      }
      setEntry(
        index,
        {
          key,
          pathname,
          page: page.scrollTop,
          tables: tablesIn(page).map((el) => el.scrollTop),
        },
        navigationType === 'PUSH'
      );
      saveTrail();
      return undefined;
    }

    saveTrail();
    if (applyScroll(page, known)) return undefined;

    // The rows are still loading: try again whenever the page changes, until
    // it fits or the admin scrolls or clicks themselves.
    restoring.current = true;
    const observer = new MutationObserver(() => {
      if (applyScroll(page, known)) stop();
    });
    const timer = setTimeout(stop, RESTORE_WAIT_MS);
    const userEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    function stop() {
      restoring.current = false;
      observer.disconnect();
      clearTimeout(timer);
      userEvents.forEach((name) => window.removeEventListener(name, stop));
    }
    observer.observe(page, { childList: true, subtree: true });
    userEvents.forEach((name) =>
      window.addEventListener(name, stop, { passive: true })
    );
    return stop;
  }, [location, navigationType]);

  useEffect(() => {
    const page = ref.current;
    if (!page) return undefined;

    const record = () => {
      const entry = getEntry(currentIndex());
      // While restoring, the short loading page would overwrite the position.
      if (!entry || restoring.current) return;
      entry.page = page.scrollTop;
      entry.tables = tablesIn(page).map((el) => el.scrollTop);
    };
    // Scroll doesn't bubble; capturing also hears the tables inside.
    page.addEventListener('scroll', record, { capture: true, passive: true });
    window.addEventListener('pagehide', saveTrail);
    return () => {
      page.removeEventListener('scroll', record, { capture: true });
      window.removeEventListener('pagehide', saveTrail);
    };
  }, []);

  return ref;
}
