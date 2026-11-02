import { useCallback, useEffect, useState, type RefCallback } from "react";
import type { View } from "react-native";

/** Start once the chart is actually on screen, not while below the fold. */
export function useChartVisibility(): {
  ref: RefCallback<View> | undefined;
  visible: boolean;
} {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const ref = useCallback(
    (node: View | null) => setElement(node as unknown as HTMLElement | null),
    [],
  );
  useEffect(() => {
    if (!element) return;
    let active = true;
    if (typeof IntersectionObserver === "undefined") {
      void Promise.resolve().then(() => {
        if (active) setVisible(true);
      });
      return () => {
        active = false;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5,
          )
        ) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [element]);
  return { ref, visible };
}
