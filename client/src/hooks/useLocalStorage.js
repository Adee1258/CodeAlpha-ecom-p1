/**
 * hooks/useLocalStorage.js — Persist state in localStorage
 * Usage: const [value, setValue] = useLocalStorage('key', defaultValue);
 */

import { useState, useEffect } from 'react';

const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (err) {
      console.error(`useLocalStorage error for key "${key}":`, err);
    }
  };

  return [storedValue, setValue];
};

export default useLocalStorage;
