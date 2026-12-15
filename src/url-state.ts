'use client';
import { useMemo, useSyncExternalStore } from 'react';

type Params = Readonly<Record<string, string | null>>;
const eventName = 'neu:url-change';
function subscribe(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener(eventName, notify);
  };
}
const snapshot = () => window.location.search;
type Batch = {
  href: string;
  changes: Map<string, string | null>;
  replace: boolean;
};
let pending: Batch | undefined;
function write(batch: Batch, clear = false) {
  if (pending !== batch || location.href !== batch.href) return;
  pending = undefined;
  const url = new URL(batch.href);
  if (clear) url.search = '';
  for (const [key, value] of batch.changes) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  if (url.href === location.href) return;
  if (batch.replace) history.replaceState(history.state, '', url);
  else history.pushState(history.state, '', url);
  window.dispatchEvent(new Event(eventName));
}
function batchFor(replace: boolean) {
  if (!pending || pending.href !== location.href)
    pending = { href: location.href, changes: new Map(), replace };
  pending.replace &&= replace;
  return pending;
}
function setParam(key: string, value: string | null, replace = true) {
  const batch = batchFor(replace);
  if (!batch.changes.size) queueMicrotask(() => write(batch));
  batch.changes.set(key, value);
}
function patchParams(changes: Params, replace = true) {
  const batch = batchFor(replace);
  for (const [key, value] of Object.entries(changes))
    batch.changes.set(key, value);
  write(batch);
}
function clearParams(replace = true) {
  pending = undefined;
  write(batchFor(replace), true);
}

/** Subscribe to browser history. Supply the request search string when rendering on the server. */
export function useUrlState(initialSearch = '') {
  const search = useSyncExternalStore(subscribe, snapshot, () => initialSearch);
  return useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      params: Object.freeze(Object.fromEntries(params)),
      getParam: (key: string) => params.get(key),
      setParam,
      patchParams,
      clearParams,
    };
  }, [search]);
}
