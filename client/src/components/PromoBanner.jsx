import { useEffect, useState } from 'react';
import api from '../api/client.js';

const key = (id) => `closed-banner-${id}`;

export default function PromoBanner() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get('/banners')
      .then((res) => setItems((res.data?.items || []).filter((b) => !sessionStorage.getItem(key(b._id)))))
      .catch((err) => console.error('Banner failed:', err));
  }, []);

  const b = items[0];
  if (!b) return null;

  const close = () => {
    sessionStorage.setItem(key(b._id), '1');
    setItems((list) => list.slice(1));
  };

  return (
    <aside aria-label="Sponsored" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div className="relative">
        <a href={b.link} target="_blank" rel="sponsored noopener noreferrer"
          className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 rounded-2xl border border-line-strong bg-white p-4 sm:pr-14 text-center sm:text-left hover:border-brand hover:shadow-md transition">
          <img src={b.image} alt="" className="w-full sm:w-56 h-auto rounded-xl shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs uppercase tracking-wider text-ink-muted">Sponsored</p>
            <p className="text-base sm:text-lg font-extrabold mt-1">{b.title}</p>
          </div>
          <span className="shrink-0 rounded-full bg-brand text-white text-sm font-semibold px-6 py-3">
            Learn more
          </span>
        </a>
        <button type="button" onClick={close} aria-label="Close advertisement"
          className="absolute top-2 right-2 w-9 h-9 rounded-full border border-line-strong bg-white shadow">
          ✕
        </button>
      </div>
    </aside>
  );
}