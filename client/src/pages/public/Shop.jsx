import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useSeo from '../../hooks/useSeo.js';
import api from '../../api/client.js'; 
import { useAuth } from '../../context/AuthContext.jsx';
import { 
  FaShoppingCart, 
  FaStar, 
  FaTools, 
  FaTruck, 
  FaShieldAlt, 
  FaFilter, 
  FaSearch 
} from 'react-icons/fa';

const CATEGORIES = ['All', 'Air Conditioners', 'Washing Machines', 'Refrigerators', 'Microwaves'];

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  // State for products
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await api.get('/shop/products');
        
        if (res.data && Array.isArray(res.data.data)) {
            setProducts(res.data.data);
        } else {
            setProducts([]);
        }
      } catch (err) {
        console.error("API Error:", err);
        setError(err.message || 'Failed to load products.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useSeo({
    title: 'Buy Home Appliances Online | AC, Fridge, Washing Machine | SmartServe',
    description: 'Shop the best home appliances at SmartServe. Buy ACs, refrigerators, and washing machines with expert installation and extended warranty.',
    path: '/shop',
  });

  // Filter logic (safe guarded against nulls)
  const filteredProducts = products.filter((p) => {
    if (!p) return false;
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleBuyClick = (productId) => {
    if (!user) {
      navigate(`/login?redirect=/checkout?product=${productId}`);
      return;
    }
    navigate(`/checkout?product=${productId}`);
  };

  return (
    <main className="bg-gray-50 min-h-screen pb-16">
      {/* Hero Section */}
      <section className="bg-white border-b border-line py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
              Upgrade Your Home. <br />
              <span className="text-brand">Buy & Install with SmartServe.</span>
            </h1>
            <p className="text-ink-muted max-w-lg mx-auto md:mx-0">
              Shop top-brand appliances at the best prices. Free delivery, expert installation, and a 1-year extended warranty on all purchases.
            </p>
          </div>
          
          <div className="w-full md:w-auto flex-1 max-w-md">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for ACs, Fridges, etc."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-gray-300 pl-11 pr-4 py-4 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: FaTruck, text: 'Free Delivery' },
            { icon: FaTools, text: 'Expert Installation' },
            { icon: FaShieldAlt, text: '1-Year Warranty' },
            { icon: FaStar, text: 'Genuine Products' },
          ].map((badge, i) => (
            <div key={i} className="flex items-center justify-center gap-2 bg-white rounded-lg p-3 border border-line text-sm font-semibold text-gray-700">
              <badge.icon className="text-brand" /> {badge.text}
            </div>
          ))}
        </div>
      </section>

      {/* Main Catalog */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-line p-5 sticky top-24">
              <div className="flex items-center gap-2 font-bold mb-4 text-gray-900">
                <FaFilter className="text-brand" /> Categories
              </div>
              <ul className="space-y-2">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        activeCategory === cat
                          ? 'bg-brand-tint text-brand-dark'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="flex-1">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {activeCategory === 'All' ? 'All Products' : activeCategory}
              </h2>
              <span className="text-sm text-ink-muted">{filteredProducts.length} results</span>
            </div>

            {loading && (
              <div className="text-center py-20">
                <p className="text-lg font-semibold text-gray-600">Loading products...</p>
              </div>
            )}

            {error && (
              <div className="text-center py-20 bg-red-50 rounded-2xl border border-red-200">
                <p className="text-lg font-semibold text-red-700 mb-2">Failed to load products</p>
                <p className="text-red-500">{error}</p>
              </div>
            )}

            {!loading && !error && (
              filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-line">
                  <p className="text-lg font-semibold text-gray-900 mb-2">No products found</p>
                  <p className="text-ink-muted">Try adjusting your search or category filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product, i) => (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      className="bg-white rounded-2xl border border-line overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
                    >
                      {/* Image link */}
                      <Link to={`/shop/${product._id}`} className="relative aspect-square bg-gray-50 p-4 block">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain mix-blend-multiply transition-transform hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-md">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </span>
                      </Link>

                      <div className="p-5 flex flex-col flex-1">
                        <p className="text-xs font-semibold text-brand mb-1">{product.category}</p>
                        <Link to={`/shop/${product._id}`}>
                          <h3 className="font-bold text-gray-900 leading-snug mb-2 line-clamp-2 hover:text-brand">
                            {product.name}
                          </h3>
                        </Link>
                        
                        <div className="flex items-end justify-between mt-auto pt-4 border-t border-line">
                          <div>
                            <p className="text-lg font-extrabold text-gray-900">₹{product.price.toLocaleString('en-IN')}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleBuyClick(product._id)}
                              disabled={product.stock < 1}
                              className="flex items-center gap-1.5 bg-brand text-white rounded-xl px-3 py-2 text-sm font-bold hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <FaShoppingCart /> {product.stock < 1 ? 'Out of Stock' : 'Buy'}
                            </button>
                            <Link 
                              to={`/shop/${product._id}`}
                              className="flex items-center gap-1.5 border border-line text-gray-700 rounded-xl px-3 py-2 text-sm font-bold hover:bg-gray-50 transition-colors"
                            >
                              View
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}