// src/hooks/useRides.js
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { BASE_RIDES, simulateRides, updateRidePrices, scoreRides } from '../data/rides';

export const useRides = (distanceKm = 8) => {
  const [rides, setRides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [priceDirection, setPriceDirection] = useState({});
  const intervalRef = useRef(null);
  const prevPricesRef = useRef({});

  const initRides = useCallback(() => {
    setIsLoading(true);
    const simulated = simulateRides(BASE_RIDES, distanceKm);
    const scored = scoreRides(simulated);
    setRides(scored);
    prevPricesRef.current = Object.fromEntries(scored.map(r => [r.id, r.price]));
    setLastUpdated(new Date());
    setIsLoading(false);
  }, [distanceKm]);

  useEffect(() => {
    initRides();
  }, [initRides]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRides(prev => {
        const updated = updateRidePrices(prev);
        const scored = scoreRides(updated);
        const dirs = {};
        scored.forEach(r => {
          const p = prevPricesRef.current[r.id];
          dirs[r.id] = r.price > p ? 'up' : r.price < p ? 'down' : 'same';
        });
        setPriceDirection(dirs);
        prevPricesRef.current = Object.fromEntries(scored.map(r => [r.id, r.price]));
        setLastUpdated(new Date());
        return scored;
      });
    }, 4000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const refresh = useCallback(() => initRides(), [initRides]);

  return { rides, isLoading, lastUpdated, priceDirection, refresh };
};

export const useFilters = (rides) => {
  const [filters, setFilters] = useState({
    maxPrice: 600,  // raised so premium rides (280-400) always show
    maxETA: 25,
    types: [],
    minComfort: 0,
  });

  const filtered = useMemo(() => {
    return rides.filter(r => {
      if (r.price > filters.maxPrice) return false;
      if (r.eta > filters.maxETA) return false;
      if (filters.types.length && !filters.types.includes(r.type)) return false;
      // Use >= and round to avoid float precision issues (4.9999 < 5.0)
      if (Math.round(r.comfortRating * 10) < Math.round(filters.minComfort * 10)) return false;
      return true;
    });
  }, [rides, filters]);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ maxPrice: 600, maxETA: 25, types: [], minComfort: 0 });
  }, []);

  return { filters, filtered, updateFilter, resetFilters };
};

export const useWaitTimer = (onComplete) => {
  const [isWaiting, setIsWaiting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef(null);

  const startWait = useCallback((seconds = 120) => {
    setIsWaiting(true);
    setSecondsLeft(seconds);
    timerRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsWaiting(false);
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [onComplete]);

  const cancelWait = useCallback(() => {
    clearInterval(timerRef.current);
    setIsWaiting(false);
    setSecondsLeft(0);
  }, []);

  useEffect(() => () => clearInterval(timerRef.current), []);

  return { isWaiting, secondsLeft, startWait, cancelWait };
};
