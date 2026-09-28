import { useEffect, useState } from 'react';

/**
 * Delays propagating a fast-changing value.
 *
 * The list pages bind their search box straight into the RTK Query argument
 * object, so without this every keystroke replaces the cache key and fires a
 * request; typing "Bamako" issued six queries and raced their responses.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
