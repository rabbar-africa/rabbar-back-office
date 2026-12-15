/**
 * The pages opened in this tab, by their place in the browser's history, and
 * how far each was scrolled. Going back can then land where the admin left
 * off. Kept in sessionStorage, so it survives a reload.
 */
export interface TrailEntry {
  /** The router's key for this history entry. */
  key: string;
  pathname: string;
  /** Scroll of the page itself. */
  page: number;
  /** Scroll of each table on it, in page order. Tables scroll on their own. */
  tables: number[];
}

const STORAGE_KEY = 'rabbar.pageTrail';

function load(): Record<number, TrailEntry> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

let trail = load();

export function saveTrail() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trail));
  } catch {
    // Blocked storage: a reload forgets the trail, nothing else.
  }
}

/** Place of the current page in the history; React Router keeps it there. */
export const currentIndex = (): number => window.history.state?.idx ?? 0;

export const getEntry = (index: number): TrailEntry | undefined => trail[index];

/** Records a page. Opening one drops whatever was ahead, as the browser does. */
export function setEntry(index: number, entry: TrailEntry, dropAhead: boolean) {
  // A new start in this tab: the old trail no longer matches its history.
  if (index === 0 && trail[0]?.key !== entry.key) trail = {};
  if (dropAhead) {
    Object.keys(trail).forEach((i) => {
      if (Number(i) > index) delete trail[Number(i)];
    });
  }
  trail[index] = entry;
}

/**
 * How many steps back the list is that the current page was opened from, or
 * null when it wasn't opened from one (a shared link, another page).
 *
 * The same lists also show as tabs in an organization's details, so a record
 * opened from there goes back there.
 */
export function stepsBackToList(
  listPath: string,
  organizationsPath: string
): number | null {
  const index = currentIndex();
  const self = window.location.pathname;
  const before: Array<[number, TrailEntry]> = [];
  for (let i = index - 1; i >= 0 && trail[i]; i--) before.push([i, trail[i]]);

  // Pages of the same record (its edit page) don't count as where it came from.
  const opener = before.find(
    ([, { pathname }]) => pathname !== self && !pathname.startsWith(`${self}/`)
  );
  const fromOrganization =
    listPath !== organizationsPath &&
    opener?.[1].pathname.startsWith(`${organizationsPath}/`);

  const target = fromOrganization
    ? opener
    : before.find(([, { pathname }]) => pathname === listPath);
  return target ? index - target[0] : null;
}
