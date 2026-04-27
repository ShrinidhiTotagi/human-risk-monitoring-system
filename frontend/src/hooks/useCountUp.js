import { useEffect, useRef, useState } from "react";

export default function useCountUp(target, duration = 600) {
  const [value, setValue] = useState(target);
  const prev = useRef(target);

  useEffect(() => {
    const start = prev.current;
    const diff = target - start;
    if (diff === 0) return;
    const steps = 20;
    const stepTime = duration / steps;
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setValue(Math.round(start + (diff * i) / steps));
      if (i >= steps) { clearInterval(timer); prev.current = target; }
    }, stepTime);
    return () => clearInterval(timer);
  }, [target, duration]);

  return value;
}
