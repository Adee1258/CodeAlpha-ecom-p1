/**
 * services/categoryService.js
 * Returns dummy categories instantly — no backend needed for demo.
 */
import { DUMMY_CATEGORIES } from '../data/dummyData';

const ok = (data) => Promise.resolve({ data });

const categoryService = {
  getAll: ()         => ok({ categories: DUMMY_CATEGORIES }),
  getOne: (idOrSlug) => {
    const cat = DUMMY_CATEGORIES.find(c => c._id === idOrSlug || c.slug === idOrSlug);
    return ok({ category: cat });
  },
  /* Admin stubs */
  create: () => ok({}),
  update: () => ok({}),
  remove: () => ok({}),
};

export default categoryService;
