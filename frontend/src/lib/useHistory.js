import { useCallback, useEffect, useRef, useState } from "react";

const shallow = (a, b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => a[k] === b[k]);
};
// Snapshots {p, items}: equal when p is shallow-equal and every item is shallow-equal.
const same = (a, b) => shallow(a.p, b.p) && a.items.length === b.items.length && a.items.every((it, i) => shallow(it, b.items[i]));

// Undo/redo over a snapshot; rapid changes (drags, typing) are merged into one step.
export function useHistory(snap, restore, delay = 400) {
  const h = useRef({ past: [], future: [], last: snap, skip: false, t: null, cur: snap });
  const [, force] = useState(0);
  h.current.cur = snap;

  useEffect(() => {
    const s = h.current;
    if (s.skip) { s.skip = false; s.last = snap; return; }
    clearTimeout(s.t);
    s.t = setTimeout(() => {
      if (same(s.last, s.cur)) { s.last = s.cur; return; }
      s.past.push(s.last);
      if (s.past.length > 60) s.past.shift();
      s.future = [];
      s.last = s.cur;
      force((n) => n + 1);
    }, delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap]);

  const go = (target, to) => {
    const s = h.current;
    to.push(s.cur);
    s.skip = true;
    s.last = target;
    restore(target);
    force((n) => n + 1);
  };
  const undo = useCallback(() => {
    const s = h.current;
    clearTimeout(s.t);
    if (!same(s.cur, s.last)) return go(s.last, s.future);
    if (s.past.length) go(s.past.pop(), s.future);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const redo = useCallback(() => {
    const s = h.current;
    if (s.future.length) go(s.future.pop(), s.past);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = h.current;
  return { undo, redo, canUndo: s.past.length > 0 || !same(s.cur, s.last), canRedo: s.future.length > 0 };
}
