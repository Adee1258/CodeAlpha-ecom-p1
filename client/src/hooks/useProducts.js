/**
 * hooks/useProducts.js — Products listing hook with filters, sort, pagination
 */

import { useState, useEffect, useCallback } from 'react';
import productService from '../services/productService';

const useProducts = (initialParams = {}) => {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [params,   setParams]   = useState({
    page: 1, limit: 12, sort: 'newest', ...initialParams,
  });

  const fetchProducts = useCallback(async (queryParams) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await productService.getProducts(queryParams || params);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchProducts();
  }, [params]);

  const updateParams = useCallback((newParams) => {
    setParams((prev) => ({ ...prev, ...newParams, page: newParams.page || 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setParams((prev) => ({ ...prev, page }));
  }, []);

  return { products, loading, error, total, pages, params, updateParams, setPage, refetch: fetchProducts };
};

export default useProducts;
