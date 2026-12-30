import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function PromoBanner() {
  const [b, setB] = useState(null);

  useEffect(() => {
    api.get('/banners')
      .then((res) => {
        const item = res.data?.items?.[0];
        if (item && sessionStorage.getItem('closedBanner') !== item._id) setB(item);
      })
      .catch((err) => console.error('Banner failed:', err));
  }, []);

  if (!b) return null;

  const close = () => {
    sessionStorage.setItem('closedBanner', b._id);
    setB(null);
  };

  return (
    <aside aria-label="Sponsored" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div className="relative">
        <a
          href={b.link}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 rounded-2xl border border-line-strong bg-white p-4 sm:pr-14 text-center sm:text-left hover:border-brand hover:shadow-md transition"
        >
          <img src={b.image} alt="" className="w-full sm:w-56 h-auto rounded-xl shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs uppercase tracking-wider text-ink-muted">Sponsored</p>
            <p className="text-base sm:text-lg font-extrabold mt-1">{b.title}</p>
          </div>
          <span className="shrink-0 rounded-full bg-brand text-white text-sm font-semibold px-6 py-3">
            Learn more
          </span>
        </a>

        <button
          type="button"
          onClick={close}
          aria-label="Close advertisement"
          className="absolute top-2 right-2 w-9 h-9 flex items-center justify-center rounded-full border border-line-strong bg-white shadow hover:bg-brand-tint"
        >
          ✕
        </button>
      </div>
    </aside>
  );
}