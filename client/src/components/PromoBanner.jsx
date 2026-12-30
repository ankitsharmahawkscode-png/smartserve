import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function PromoBanner() {
  const [b, setB] = useState(null);

  useEffect(() => {
    api.get('/banners')
      .then((res) => setB(res.data?.items?.[0] || null))
      .catch((err) => console.error('Banner failed:', err));
  }, []);

  if (!b) return null;

  return (
    <aside aria-label="Sponsored" className="max-w-3xl mx-auto px-4 pt-6">
      <a href={b.link} target="_blank" rel="sponsored noopener noreferrer">
        <img src={b.image} alt={b.title} className="w-full rounded-xl" />
      </a>
    </aside>
  );
}