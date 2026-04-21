import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../hooks/useApi';
import './Products.css';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '';
  const page = Number(searchParams.get('page')) || 1;
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (keyword) params.set('keyword', keyword);
        if (category) params.set('category', category);
        if (sort) params.set('sort', sort);
        if (page > 1) params.set('page', page);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        const { data } = await api.get(`/products?${params}`);
        setProducts(data.products);
        setTotal(data.total);
        setPages(data.pages);
      } finally { setLoading(false); }
    };
    load();
  }, [keyword, category, sort, page, minPrice, maxPrice]);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="products-page page-enter">
      <div className="products-hero">
        <div className="container">
          <h1>{category || (keyword ? `Search: "${keyword}"` : 'All Products')}</h1>
          <p>{total} product{total !== 1 ? 's' : ''} found</p>
        </div>
      </div>
      <div className="container">
        <div className="products-layout">
          {/* Sidebar */}
          <aside className="sidebar">
            <div className="filter-group">
              <h3>Categories</h3>
              <button className={!category ? 'active' : ''} onClick={() => setParam('category', '')}>All</button>
              {categories.map(cat => (
                <button key={cat} className={category === cat ? 'active' : ''} onClick={() => setParam('category', cat)}>{cat}</button>
              ))}
            </div>
            <div className="filter-group">
              <h3>Price Range</h3>
              <div className="price-inputs">
                <input type="number" placeholder="Min" value={minPrice} onChange={e => setParam('minPrice', e.target.value)} />
                <span>–</span>
                <input type="number" placeholder="Max" value={maxPrice} onChange={e => setParam('maxPrice', e.target.value)} />
              </div>
            </div>
            <div className="filter-group">
              <h3>Sort By</h3>
              {[
                { val: '', label: 'Newest' },
                { val: 'price_asc', label: 'Price: Low → High' },
                { val: 'price_desc', label: 'Price: High → Low' },
                { val: 'rating', label: 'Top Rated' },
              ].map(s => (
                <button key={s.val} className={sort === s.val ? 'active' : ''} onClick={() => setParam('sort', s.val)}>{s.label}</button>
              ))}
            </div>
            {(category || keyword || sort || minPrice || maxPrice) && (
              <button className="clear-filters" onClick={() => setSearchParams({})}>Clear All Filters</button>
            )}
          </aside>

          {/* Main */}
          <main className="products-main">
            {loading ? (
              <div className="spinner-wrap"><div className="spinner" /></div>
            ) : products.length === 0 ? (
              <div className="no-products">
                <p>No products found.</p>
                <button className="btn btn-outline" onClick={() => setSearchParams({})}>Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="products-grid">{products.map(p => <ProductCard key={p._id} product={p} />)}</div>
                {pages > 1 && (
                  <div className="pagination">
                    {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                      <button key={p} className={page === p ? 'active' : ''} onClick={() => setParam('page', p)}>{p}</button>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
