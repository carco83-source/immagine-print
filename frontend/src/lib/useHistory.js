import { useCallback, useEffect, useRef, useState } from "react";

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
      if (s.last === s.cur) return;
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
    if (s.cur !== s.last) return go(s.last, s.future);
    if (s.past.length) go(s.past.pop(), s.future);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const redo = useCallback(() => {
    const s = h.current;
    if (s.future.length) go(s.future.pop(), s.past);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = h.current;
  return { undo, redo, canUndo: s.past.length > 0 || s.cur !== s.last, canRedo: s.future.length > 0 };
}
