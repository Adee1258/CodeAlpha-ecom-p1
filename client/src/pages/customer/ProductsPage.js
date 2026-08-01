/**
 * pages/customer/ProductsPage.js — Premium product listing with dummy data
 */
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  AdjustmentsHorizontalIcon,
  XMarkIcon,
  StarIcon,
  SparklesIcon,
  CheckCircleIcon,
  FunnelIcon,
  Squares2X2Icon,
  ListBulletIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import productService  from '../../services/productService';
import categoryService from '../../services/categoryService';
import ProductCard     from '../../components/product/ProductCard';
import Pagination      from '../../components/common/Pagination';
import Spinner         from '../../components/common/Spinner';
import useDebounce     from '../../hooks/useDebounce';
import './ProductsPage.css';

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First'       },
  { value: 'popular',    label: 'Most Popular'        },
  { value: 'price-asc',  label: 'Price: Low → High'  },
  { value: 'price-desc', label: 'Price: High → Low'  },
  { value: 'rating',     label: 'Top Rated'           },
];

const PRICE_PRESETS = [
  { label: 'Under $50',      min: '',   max: '50'   },
  { label: '$50 – $100',     min: '50', max: '100'  },
  { label: '$100 – $300',    min: '100',max: '300'  },
  { label: 'Over $300',      min: '300',max: ''     },
];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products,    setProducts]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [total,       setTotal]       = useState(0);
  const [pages,       setPages]       = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode,    setViewMode]    = useState('grid'); // 'grid' | 'list'

  const [filters, setFilters] = useState({
    search:    searchParams.get('search')    || '',
    category:  searchParams.get('category') || '',
    sort:      searchParams.get('sort')      || 'newest',
    minPrice:  searchParams.get('minPrice') || '',
    maxPrice:  searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating')|| '',
    featured:  searchParams.get('featured') || '',
    inStock:   searchParams.get('inStock')  || '',
    page:      parseInt(searchParams.get('page')) || 1,
  });

  const debouncedSearch = useDebounce(filters.search, 400);

  useEffect(() => {
    categoryService.getAll().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { ...filters, search: debouncedSearch, limit: 12 };
        Object.keys(params).forEach(k => { if (params[k] === '') delete params[k]; });
        const { data } = await productService.getProducts(params);
        setProducts(data.products);
        setTotal(data.total);
        setPages(data.pages);
      } catch { setProducts([]); }
      finally   { setLoading(false); }
    };
    load();
  }, [filters.category, filters.sort, filters.minPrice, filters.maxPrice,
      filters.minRating, filters.featured, filters.inStock, filters.page, debouncedSearch]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value, page: key !== 'page' ? 1 : value };
    setFilters(next);
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => { if (v && v !== '') sp.set(k, v); });
    setSearchParams(sp, { replace: true });
  };

  const clearFilters = () => {
    const reset = { search: '', category: '', sort: 'newest', minPrice: '', maxPrice: '', minRating: '', featured: '', inStock: '', page: 1 };
    setFilters(reset);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = filters.category || filters.minPrice || filters.maxPrice
    || filters.minRating || filters.featured || filters.inStock;

  const activeFilterCount = [filters.category, filters.minPrice || filters.maxPrice,
    filters.minRating, filters.featured, filters.inStock].filter(Boolean).length;

  const renderStars = (count) => Array.from({ length: 5 }).map((_, i) =>
    i < count
      ? <StarSolid key={i} style={{ width: 14, height: 14, color: '#f59e0b' }} />
      : <StarIcon  key={i} style={{ width: 14, height: 14, color: '#e2e8f0' }} />
  );

  return (
    <>
      <Helmet>
        <title>All Products — EcomStore</title>
        <meta name="description" content="Browse our full catalogue of products." />
      </Helmet>

      {/* Page Header */}
      <div className="page-header">
        <div className="container">
          <h1>{filters.search ? `Results for "${filters.search}"` : 'All Products'}</h1>
          <p>{total} {total === 1 ? 'product' : 'products'} found</p>
        </div>
      </div>

      <div className="container products-page">

        {/* Mobile filter toggle */}
        <button
          className="products-page__filter-toggle btn btn-secondary"
          onClick={() => setSidebarOpen(true)}
        >
          <FunnelIcon style={{ width: 18, height: 18 }} />
          Filters
          {activeFilterCount > 0 && (
            <span className="badge badge-primary">{activeFilterCount}</span>
          )}
        </button>

        {/* ── Sidebar ───────────────────────────────────── */}
        <aside className={`products-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="products-sidebar__header">
            <h3>
              <AdjustmentsHorizontalIcon style={{ width: 18, height: 18 }} />
              Filters
            </h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {hasActiveFilters && (
                <button className="btn btn-danger btn-sm" onClick={clearFilters}>
                  Clear All
                </button>
              )}
              <button className="products-sidebar__close" onClick={() => setSidebarOpen(false)}>
                <XMarkIcon style={{ width: 20, height: 20 }} />
              </button>
            </div>
          </div>

          {/* Category */}
          <div className="filter-group">
            <h4 className="filter-group__title">Category</h4>
            <div className="filter-group__options">
              <label className={`filter-option ${!filters.category ? 'active' : ''}`}>
                <input type="radio" name="category" value=""
                  checked={!filters.category}
                  onChange={() => updateFilter('category', '')} />
                <span>All Categories</span>
              </label>
              {categories.map(c => (
                <label key={c._id} className={`filter-option ${filters.category === c._id ? 'active' : ''}`}>
                  <input type="radio" name="category" value={c._id}
                    checked={filters.category === c._id}
                    onChange={() => updateFilter('category', c._id)} />
                  <span>{c.name}</span>
                  {c.productCount > 0 && <em>({c.productCount})</em>}
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <h4 className="filter-group__title">Price Range</h4>
            <div className="filter-price-presets">
              {PRICE_PRESETS.map(p => {
                const active = filters.minPrice === p.min && filters.maxPrice === p.max;
                return (
                  <button
                    key={p.label}
                    className={`filter-price-preset ${active ? 'active' : ''}`}
                    onClick={() => {
                      updateFilter('minPrice', p.min);
                      setTimeout(() => updateFilter('maxPrice', p.max), 0);
                    }}
                  >
                    {active && <CheckCircleIcon style={{ width: 13, height: 13 }} />}
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="filter-price-inputs" style={{ marginTop: 12 }}>
              <input type="number" placeholder="Min $" className="form-control"
                value={filters.minPrice}
                onChange={e => updateFilter('minPrice', e.target.value)} />
              <span>–</span>
              <input type="number" placeholder="Max $" className="form-control"
                value={filters.maxPrice}
                onChange={e => updateFilter('maxPrice', e.target.value)} />
            </div>
          </div>

          {/* Min Rating */}
          <div className="filter-group">
            <h4 className="filter-group__title">Minimum Rating</h4>
            {[4, 3, 2, 1].map(r => (
              <label key={r} className={`filter-rating-option ${filters.minRating === String(r) ? 'active' : ''}`}>
                <input type="radio" name="rating" value={r}
                  checked={filters.minRating === String(r)}
                  onChange={() => updateFilter('minRating', String(r))} />
                <div className="filter-rating-stars">{renderStars(r)}</div>
                <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>& up</span>
              </label>
            ))}
            {filters.minRating && (
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}
                onClick={() => updateFilter('minRating', '')}>
                Clear rating
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="filter-group">
            <h4 className="filter-group__title">Quick Filters</h4>
            <label className={`filter-option ${filters.featured === 'true' ? 'active' : ''}`}>
              <input type="checkbox" checked={filters.featured === 'true'}
                onChange={e => updateFilter('featured', e.target.checked ? 'true' : '')} />
              <SparklesIcon style={{ width: 15, height: 15, color: 'var(--color-primary)' }} />
              <span>Featured Only</span>
            </label>
            <label className={`filter-option ${filters.inStock === 'true' ? 'active' : ''}`}>
              <input type="checkbox" checked={filters.inStock === 'true'}
                onChange={e => updateFilter('inStock', e.target.checked ? 'true' : '')} />
              <CheckCircleIcon style={{ width: 15, height: 15, color: 'var(--color-success)' }} />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div className="products-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ── Main Content ───────────────────────────────── */}
        <div className="products-main">

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="filter-chips">
              {filters.category && (
                <span className="filter-chip">
                  {categories.find(c => c._id === filters.category)?.name || 'Category'}
                  <button onClick={() => updateFilter('category', '')}><XMarkIcon style={{ width: 12, height: 12 }} /></button>
                </span>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <span className="filter-chip">
                  ${filters.minPrice || '0'} – ${filters.maxPrice || '∞'}
                  <button onClick={() => { updateFilter('minPrice', ''); updateFilter('maxPrice', ''); }}><XMarkIcon style={{ width: 12, height: 12 }} /></button>
                </span>
              )}
              {filters.minRating && (
                <span className="filter-chip">
                  {filters.minRating}+ Stars
                  <button onClick={() => updateFilter('minRating', '')}><XMarkIcon style={{ width: 12, height: 12 }} /></button>
                </span>
              )}
              {filters.featured === 'true' && (
                <span className="filter-chip">
                  Featured
                  <button onClick={() => updateFilter('featured', '')}><XMarkIcon style={{ width: 12, height: 12 }} /></button>
                </span>
              )}
              {filters.inStock === 'true' && (
                <span className="filter-chip">
                  In Stock
                  <button onClick={() => updateFilter('inStock', '')}><XMarkIcon style={{ width: 12, height: 12 }} /></button>
                </span>
              )}
            </div>
          )}

          {/* Toolbar */}
          <div className="products-toolbar">
            <p className="products-toolbar__count">
              {loading ? 'Loading…' : (
                <><strong>{products.length}</strong> of <strong>{total}</strong> products</>
              )}
            </p>
            <div className="products-toolbar__sort">
              <label htmlFor="sort">Sort by:</label>
              <select id="sort" className="form-control"
                value={filters.sort}
                onChange={e => updateFilter('sort', e.target.value)}>
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {/* View toggle */}
              <div className="view-toggle">
                <button
                  className={`view-toggle__btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  title="Grid view"
                >
                  <Squares2X2Icon />
                </button>
                <button
                  className={`view-toggle__btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  title="List view"
                >
                  <ListBulletIcon />
                </button>
              </div>
            </div>
          </div>

          {/* Products */}
          {loading ? (
            <div className="loading-screen"><Spinner /></div>
          ) : products.length === 0 ? (
            <div className="empty-state" style={{ padding: '80px 24px' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🔍</div>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search term.</p>
              <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={clearFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className={`products-grid ${viewMode === 'list' ? 'products-grid--list' : ''}`}>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              <Pagination
                page={filters.page}
                pages={pages}
                onPageChange={p => updateFilter('page', p)}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductsPage;
