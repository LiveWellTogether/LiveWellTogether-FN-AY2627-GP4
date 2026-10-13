import { useCallback, useEffect, useState } from 'react';

import { sampleSource } from './sample';
import type { FilterRange, HealthSnapshot, HealthSource } from './types';

export type { FilterRange, HealthSnapshot, StepPoint } from './types';

const REFRESH_MS = 60_000;

/**
 * The step source for this platform.
 * TODO(health): on iOS return the HealthKit source and on Android the Health Connect source once the
 * development build exists. Until then (and on the web) the sample source is used.
 */
function getHealthSource(): HealthSource {
  return sampleSource;
}

/** Steps for the chosen range. Refreshes every minute and on demand, so the numbers stay up to date. */
export function useHealthData(range: FilterRange) {
  const [snapshot, setSnapshot] = useState<HealthSnapshot | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      void getHealthSource()
        .getSnapshot(range, new Date())
        .then((next) => {
          if (active) setSnapshot(next);
        });
    };
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [range, tick]);

  const refresh = useCallback(() => setTick((value) => value + 1), []);
  return { snapshot, refresh };
}
