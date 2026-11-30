import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useSeo from '../../hooks/useSeo.js';
import api from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { 
  FaStar, 
  FaShoppingCart, 
  FaTruck, 
  FaTools, 
  FaShieldAlt, 
  FaArrowLeft, 
  FaCheckCircle 
} from 'react-icons/fa';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/shop/products/${id}`);
        setProduct(res.data.data);
      } catch (err) {
        console.error(err);
        setError('Product not found or is currently unavailable.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  useSeo({
    title: product ? `${product.name} | SmartServe Shop` : 'Product Details | SmartServe',
    description: product ? product.description?.slice(0, 155) : '',
    path: `/shop/${id}`,
  });
  const handleBuyClick = () => {
    // 1. Check if user is logged in
    if (!user) {
      // Save the redirect path so they come back here after login
      navigate(`/login?redirect=/shop/${id}`);
      return;
    }
    
    // 2. If logged in, proceed to checkout
    // (You can build this checkout page later)
    navigate(`/checkout?product=${product._id}`);
  };

  if (loading) return <div className="min-h-screen flex justify-center items-center text-lg font-bold">Loading product...</div>;
  if (error || !product) return (
    <div className="min-h-screen flex flex-col justify-center items-center">
      <p className="text-xl font-bold text-red-600 mb-4">{error}</p>
      <Link to="/shop" className="text-brand font-semibold underline">Back to Shop</Link>
    </div>
  );

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <main className="bg-gray-50 min-h-screen pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/shop" className="hover:text-brand flex items-center gap-1">
            <FaArrowLeft /> Back to Shop
          </Link>
          <span>/</span>
          <span className="font-semibold text-gray-800">{product.name}</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-sm border border-line overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            
            {/* Left: Image */}
            <div className="p-8 sm:p-12 bg-gray-50 flex items-center justify-center relative">
              {discount > 0 && (
                <span className="absolute top-6 left-6 bg-red-600 text-white text-sm font-bold px-3 py-1 rounded-md shadow-sm">
                  {discount}% OFF
                </span>
              )}
              <motion.img 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                src={product.image} 
                alt={product.name}
                className="w-full max-w-md h-auto object-contain mix-blend-multiply drop-shadow-xl"
              />
            </div>

            {/* Right: Details */}
            <div className="p-8 sm:p-12 flex flex-col justify-center">
              <p className="text-brand font-bold text-sm tracking-wider uppercase mb-2">{product.category}</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight mb-4">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1 text-[#d97706] bg-orange-50 px-3 py-1 rounded-full">
                  <FaStar />
                  <span className="font-bold text-sm">{product.rating || 'New'}</span>
                </div>
                <span className="text-sm text-gray-500 font-medium">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <div className="mb-8">
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-extrabold text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
                  {product.originalPrice > product.price && (
                    <span className="text-lg text-gray-400 line-through mb-1">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                  )}
                </div>
                <p className="text-green-600 text-sm font-semibold mt-2 flex items-center gap-1">
                  <FaCheckCircle /> Inclusive of all taxes
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button 
                  onClick={handleBuyClick}
                  disabled={product.stock <= 0}
                  className="flex-1 bg-brand-dark text-white rounded-xl px-8 py-4 font-bold text-lg flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  <FaShoppingCart /> Buy Now
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 border-t border-line pt-6">
                <div className="text-center">
                  <FaTruck className="text-2xl text-brand mx-auto mb-2" />
                  <p className="text-xs font-semibold text-gray-700">Free Delivery</p>
                </div>
                <div className="text-center border-x border-line">
                  <FaTools className="text-2xl text-brand mx-auto mb-2" />
                  <p className="text-xs font-semibold text-gray-700">Expert Install</p>
                </div>
                <div className="text-center">
                  <FaShieldAlt className="text-2xl text-brand mx-auto mb-2" />
                  <p className="text-xs font-semibold text-gray-700">1 Yr Warranty</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Description & Features */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-line shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Product Description</h2>
            <div className="prose prose-sm sm:prose-base text-gray-600 whitespace-pre-line leading-relaxed">
              {product.description}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-line shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Key Features</h2>
            <ul className="space-y-3">
              {product.features?.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-gray-700 font-medium">
                  <FaCheckCircle className="text-green-500 mt-0.5 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </main>
  );
}