/**
 * services/productService.js
 * Returns dummy data instantly — no backend needed for demo.
 */
import {
  getFeaturedProducts,
  getNewArrivals,
  getProductById,
  getFilteredProducts,
  getRelatedProducts,
  DUMMY_PRODUCTS,
} from '../data/dummyData';

/* Wrap in a resolved promise to keep the same async API shape */
const ok = (data) => Promise.resolve({ data });

const productService = {
  getProducts: (params) => {
    const result = getFilteredProducts(params || {});
    return ok(result);
  },

  getFeatured: (limit = 8) => {
    const products = getFeaturedProducts(limit);
    return ok({ products });
  },

  getNewArrivals: (limit = 4) => {
    const products = getNewArrivals(limit);
    return ok({ products });
  },

  search: (q) => {
    const { products } = getFilteredProducts({ search: q });
    return ok({ products });
  },

  getProduct: (idOrSlug) => {
    const product = getProductById(idOrSlug);
    const related = product ? getRelatedProducts(product, 4) : [];
    return ok({ product, related });
  },

  /* Admin stubs — no-op for demo */
  createProduct: () => ok({}),
  updateProduct: () => ok({}),
  deleteProduct: () => ok({}),
  deleteImage:   () => ok({}),
};

export default productService;
