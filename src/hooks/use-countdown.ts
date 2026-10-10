import { useEffect, useState } from 'react';

/** Simple countdown timer. Counts down once per second while `running`. */
export function useCountdown(totalSeconds: number) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const finished = remaining === 0;

  useEffect(() => {
    if (!running || finished) return;
    const id = setInterval(() => setRemaining((seconds) => Math.max(seconds - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [running, finished]);

  return {
    remaining,
    finished,
    running: running && !finished,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    reset: () => {
      setRunning(false);
      setRemaining(totalSeconds);
    },
  };
}
