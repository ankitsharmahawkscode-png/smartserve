import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useSeo from '../../hooks/useSeo.js';
import api, { apiMessage } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { FaShoppingCart, FaStar, FaTools, FaTruck, FaShieldAlt, FaSearch } from 'react-icons/fa';

const BADGES = [
  [FaTruck, 'Free Delivery'],
  [FaTools, 'Expert Installation'],
  [FaShieldAlt, '1-Year Warranty'],
  [FaStar, 'Genuine Products'],
];

const SORTS = {
  featured: ['Featured', null],
  low: ['Price: low to high', (a, b) => (a.price || 0) - (b.price || 0)],
  high: ['Price: high to low', (a, b) => (b.price || 0) - (a.price || 0)],
};

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const activeCategory = params.get('category') || 'All';
  const query = params.get('q') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured';
  const navigate = useNavigate();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/shop/products');
      const list = res.data?.data;
      setProducts(Array.isArray(list) ? list.filter(Boolean) : []);
    } catch (err) {
      setError(apiMessage(err) || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useSeo({
    title: 'Buy Home Appliances Online | AC, Fridge, Washing Machine | SmartServe',
    description: 'Shop the best home appliances at SmartServe. Buy ACs, refrigerators, and washing machines with expert installation and extended warranty.',
    path: '/shop',
  });

  // Filters live in the URL, so they survive refresh, back and sharing
  const setParam = (key, value) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  };

  // Categories and counts come from the products themselves
  const categories = useMemo(() => {
    const counts = {};
    products.forEach((p) => { if (p.category) counts[p.category] = (counts[p.category] || 0) + 1; });
    return [['All', products.length], ...Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))];
  }, [products]);

  const visible = products.filter(
    (p) =>
      (activeCategory === 'All' || p.category === activeCategory) &&
      (p.name || '').toLowerCase().includes(query.trim().toLowerCase())
  );
  if (SORTS[sort][1]) visible.sort(SORTS[sort][1]);

  const buy = (id) => {
    const target = `/checkout?product=${id}`;
    navigate(user ? target : `/login?redirect=${encodeURIComponent(target)}`);
  };

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      <section className="border-b border-line bg-white px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="text-center md:flex-1 md:text-left">
            <h1 className="mb-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Upgrade Your Home. <br />
              <span className="text-brand">Buy & Install with SmartServe.</span>
            </h1>
            <p className="mx-auto max-w-lg text-ink-muted md:mx-0">
              Shop top-brand appliances at the best prices. Free delivery, expert installation, and a 1-year extended warranty on all purchases.
            </p>
          </div>
          <label className="relative block w-full md:max-w-md md:flex-1">
            <span className="sr-only">Search products</span>
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search for ACs, Fridges, etc."
              value={query}
              onChange={(e) => setParam('q', e.target.value)}
              className="w-full rounded-xl border border-gray-300 py-3.5 pl-11 pr-4 shadow-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </label>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-2 py-5 sm:gap-4 md:grid-cols-4">
          {BADGES.map(([Icon, text]) => (
            <li key={text} className="flex items-center justify-center gap-2 rounded-lg border border-line bg-white p-3 text-center text-xs font-semibold text-gray-700 sm:text-sm">
              <Icon className="shrink-0 text-brand" /> {text}
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-5 lg:flex-row lg:gap-8">
          <aside className="min-w-0 lg:w-64 lg:shrink-0">
            <div className="lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-5">
              <p className="mb-3 hidden font-bold lg:block">Categories</p>
              <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col">
                {categories.map(([name, count]) => (
                  <li key={name} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={activeCategory === name}
                      onClick={() => setParam('category', name === 'All' ? '' : name)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 whitespace-nowrap rounded-lg border border-line px-3 text-sm font-semibold lg:border-0 ${
                        activeCategory === name ? 'bg-brand-tint text-brand-dark' : 'bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {name} <span className="text-xs font-normal">{count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <section className="min-w-0 flex-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {activeCategory === 'All' ? 'All Products' : activeCategory}
                {!loading && !error && <span className="ml-2 text-sm font-normal text-ink-muted">{visible.length} results</span>}
              </h2>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setParam('sort', e.target.value === 'featured' ? '' : e.target.value)}
                className="min-h-[40px] rounded-lg border border-line bg-white px-3 text-sm"
              >
                {Object.entries(SORTS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>

            {loading ? (
              <div role="status" aria-label="Loading products" className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-gray-200" />)}
              </div>
            ) : error ? (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-16 text-center">
                <p className="mb-3 text-red-700">{error}</p>
                <button type="button" onClick={load} className="rounded-xl bg-brand px-5 py-2 text-sm font-bold text-white">Try again</button>
              </div>
            ) : visible.length === 0 ? (
              <div className="rounded-2xl border border-line bg-white px-4 py-16 text-center">
                <p className="mb-3 font-semibold">No products found</p>
                <button type="button" onClick={() => setParams({})} className="text-sm font-bold text-brand underline">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-3">
                {visible.map((p) => {
                  const off = p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
                  const soldOut = p.stock < 1;
                  return (
                    <article key={p._id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
                      <Link to={`/shop/${p._id}`} className="relative block aspect-square bg-gray-50 p-3">
                        <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-contain mix-blend-multiply" />
                        {off > 0 && <span className="absolute left-2 top-2 rounded-md bg-red-100 px-2 py-1 text-xs font-bold text-red-700">{off}% OFF</span>}
                      </Link>
                      <div className="flex flex-1 flex-col p-3 sm:p-5">
                        <p className="mb-1 text-xs font-semibold text-brand">{p.category}</p>
                        <Link to={`/shop/${p._id}`}>
                          <h3 className="mb-3 line-clamp-2 text-sm font-bold leading-snug hover:text-brand sm:text-base">{p.name}</h3>
                        </Link>
                        <div className="mt-auto border-t border-line pt-3">
                          <p className="mb-2 text-lg font-extrabold">
                            ₹{Number(p.price || 0).toLocaleString('en-IN')}
                            {off > 0 && <del className="ml-2 text-xs font-normal text-ink-muted">₹{p.originalPrice.toLocaleString('en-IN')}</del>}
                          </p>
                          <button
                            type="button"
                            onClick={() => buy(p._id)}
                            disabled={soldOut}
                            className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-2 text-sm font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <FaShoppingCart /> {soldOut ? 'Out of Stock' : 'Buy'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}