import { useEffect, useState } from "react";

const Q = "(min-width: 1024px)";

export const useDesktop = () => {
  const [on, setOn] = useState(() => window.matchMedia(Q).matches);
  useEffect(() => {
    const m = window.matchMedia(Q);
    const f = () => setOn(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return on;
};
