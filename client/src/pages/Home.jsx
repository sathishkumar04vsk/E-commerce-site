import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { formatMoney } from '../App';
import { useStore } from '../main';

const imagePositions = {
  1: '86% 66%', 2: '59% 68%', 3: '78% 92%',
  4: '61% 35%', 5: '91% 38%', 6: '68% 50%'
};

function ProductSkeleton() {
  return <article className="product-card skeleton-card"><div /><span /><span /><span /></article>;
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useStore();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      api(`/products?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`, { signal: controller.signal })
        .then(setProducts)
        .catch(error => error.name !== 'AbortError' && setError(error.message))
        .finally(() => setLoading(false));
    }, q ? 250 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [q, category]);

  return <section>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-content">
        <span className="eyebrow">Designed for your everyday</span>
        <h1 id="hero-title">Make your workspace work <em>beautifully.</em></h1>
        <p>Considered tech essentials, picked for comfort, focus, and the way you actually work.</p>
        <a className="button button-inline" href="#collection">Explore the collection <span aria-hidden="true">→</span></a>
        <div className="hero-proof"><span>✓ 1-year warranty</span><span>✓ Secure checkout</span><span>✓ Easy returns</span></div>
      </div>
    </section>

    <div className="trust-strip">
      <div><strong>Free delivery</strong><span>On orders over ₹2,000</span></div>
      <div><strong>7-day returns</strong><span>Simple and stress-free</span></div>
      <div><strong>Secure payments</strong><span>Your details stay protected</span></div>
      <div><strong>Human support</strong><span>Help when you need it</span></div>
    </div>

    <section id="collection" className="collection">
      <div className="section-heading">
        <div><span className="eyebrow">Shop the edit</span><h2>Everyday essentials, elevated.</h2></div>
        <p>{loading ? 'Finding products…' : `${products.length} product${products.length === 1 ? '' : 's'}`}</p>
      </div>
      <div className="filters" role="search">
        <label className="search-field"><span className="sr-only">Search products</span><span aria-hidden="true">⌕</span>
          <input placeholder="Search the collection" value={q} onChange={event => setQ(event.target.value)} />
          {q && <button aria-label="Clear search" onClick={() => setQ('')}>×</button>}
        </label>
        <label><span className="sr-only">Filter by category</span>
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option><option>Accessories</option><option>Audio</option><option>Office</option>
          </select>
        </label>
      </div>

      {error && <div className="inline-alert" role="alert"><strong>We couldn’t load the collection.</strong><span>{error}</span><button onClick={() => location.reload()}>Try again</button></div>}
      {loading ? <div className="product-grid">{Array.from({ length: 6 }, (_, i) => <ProductSkeleton key={i} />)}</div>
        : products.length ? <div className="product-grid">{products.map(product =>
          <article className="product-card" key={product.id}>
            <div className="product-image-wrap">
              <img src="/images/nexora-hero.png" style={{ objectPosition: imagePositions[product.id] }} alt={product.name} />
              {product.stock === 0 && <span className="stock-badge">Sold out</span>}
              {product.rating >= 4.6 && <span className="feature-badge">Bestseller</span>}
            </div>
            <div className="product-info">
              <div className="product-meta"><span>{product.category}</span><span aria-label={`${product.rating} out of 5 stars`}>★ {product.rating}</span></div>
              <h3>{product.name}</h3><p>{product.description}</p>
              <div className="product-buy"><strong>{formatMoney(product.price)}</strong>
                <button disabled={!product.stock} onClick={() => addToCart(product)}>{product.stock ? 'Add to bag' : 'Unavailable'}</button>
              </div>
              {product.stock > 0 && product.stock < 7 && <small className="low-stock">Only {product.stock} left</small>}
            </div>
          </article>)}</div>
          : <div className="empty-state compact"><h3>No matches found</h3><p>Try another search or clear your filters.</p><button className="button button-inline" onClick={() => { setQ(''); setCategory(''); }}>Clear filters</button></div>}
    </section>
  </section>;
}
