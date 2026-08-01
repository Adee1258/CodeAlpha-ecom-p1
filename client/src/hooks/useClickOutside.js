/**
 * hooks/useClickOutside.js — Detect clicks outside a ref element
 * Usage: const ref = useClickOutside(() => setOpen(false));
 *        <div ref={ref}>...</div>
 */

import { useEffect, useRef } from 'react';

const useClickOutside = (handler) => {
  const ref = useRef(null);

  useEffect(() => {
    const listener = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        handler(e);
      }
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [handler]);

  return ref;
};

export default useClickOutside;
