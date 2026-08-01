/**
 * hooks/useFetch.js — Generic data-fetching hook
 * Handles loading, error and data states for any async function
 *
 * Usage:
 *   const { data, loading, error, execute } = useFetch(productService.getProducts, { page: 1 });
 */

import { useState, useEffect, useCallback, useRef } from 'react';

const useFetch = (fetchFn, params = null, immediate = true) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error,   setError]   = useState(null);

  // Track whether the component is still mounted to avoid state updates after unmount
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(
    async (overrideParams) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchFn(overrideParams ?? params);
        if (mountedRef.current) {
          setData(res.data);
          setLoading(false);
        }
        return res.data;
      } catch (err) {
        if (mountedRef.current) {
          setError(err.response?.data?.message || err.message || 'Something went wrong');
          setLoading(false);
        }
        throw err;
      }
    },
    [fetchFn, params]
  );

  useEffect(() => {
    if (immediate) execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset, setData };
};

export default useFetch;
