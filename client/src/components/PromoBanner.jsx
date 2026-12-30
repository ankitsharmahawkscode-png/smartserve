import { Link } from 'react-router-dom';

export default function PromoBanner() {
  return (
    <section
      aria-label="Promotion"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8"
    >
      <Link to="/services">
        <img
          src="/ad.jpg"
          alt="Describe your offer here"
          className="w-full rounded-2xl"
        />
      </Link>
    </section>
  );
}