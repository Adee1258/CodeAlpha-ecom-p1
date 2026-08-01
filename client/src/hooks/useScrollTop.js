/**
 * hooks/useScrollTop.js — Scroll to top on route change
 * Place <ScrollToTop /> once inside <Router> or call the hook in a layout
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const useScrollTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
};

export default useScrollTop;
