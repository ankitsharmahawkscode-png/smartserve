import useFetch from '../hooks/useFetch.js';

export default function PromoBanner() {
  const b = useFetch('/banners').data?.items?.[0];
  if (!b) return null;

  return (
    <aside aria-label="Sponsored" className="max-w-3xl mx-auto px-4 pt-6">
      <a href={b.link} target="_blank" rel="sponsored noopener noreferrer">
        <img src={b.image} alt={b.title} className="w-full rounded-xl" />
      </a>
    </aside>
  );
}