import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import useSeo from '../../hooks/useSeo.js';
import api from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { FaCheckCircle, FaLock, FaArrowLeft } from 'react-icons/fa';

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('product');
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form State
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'COD' // Default to Cash on Delivery for simplicity
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useSeo({ title: 'Checkout | SmartServe', noindex: true });

  useEffect(() => {
    if (!productId) {
      navigate('/shop');
      return;
    }

    const fetchProduct = async () => {
      try {
        const res = await api.get(`/shop/products/${productId}`);
        setProduct(res.data.data);
      } catch (err) {
        setError('Product not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Call the backend createOrder route
      await api.post('/shop/orders', {
        items: [{ product: product._id, quantity: 1 }],
        shippingAddress: form,
        paymentMethod: form.paymentMethod,
      });
      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="p-20 text-center font-bold">Loading checkout...</div>;
  if (error || !product) return <div className="p-20 text-center text-red-600 font-bold">{error}</div>;

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
          <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-500 mb-6">Your order for {product.name} has been confirmed. We will contact you shortly.</p>
          <Link to="/shop" className="bg-brand text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-dark">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <main className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link to={`/shop/${product._id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-brand mb-6">
          <FaArrowLeft /> Back to Product
        </Link>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-line">
            <h2 className="text-xl font-bold mb-6">Shipping Details</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Full Name</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} required className="w-full rounded-lg border p-3 focus:border-brand outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Phone</label>
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} required className="w-full rounded-lg border p-3 focus:border-brand outline-none" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Address</label>
                <input type="text" name="addressLine1" value={form.addressLine1} onChange={handleChange} required className="w-full rounded-lg border p-3 focus:border-brand outline-none" />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">City</label>
                  <input type="text" name="city" value={form.city} onChange={handleChange} required className="w-full rounded-lg border p-3 focus:border-brand outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">State</label>
                  <input type="text" name="state" value={form.state} onChange={handleChange} required className="w-full rounded-lg border p-3 focus:border-brand outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Pincode</label>
                  <input type="text" name="pincode" value={form.pincode} onChange={handleChange} required className="w-full rounded-lg border p-3 focus:border-brand outline-none" />
                </div>
              </div>

              <div className="pt-4 border-t">
                <label className="block text-sm font-semibold mb-2">Payment Method</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="paymentMethod" value="COD" checked={form.paymentMethod === 'COD'} onChange={handleChange} />
                    Cash on Delivery
                  </label>
                  {/* <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="paymentMethod" value="Online" checked={form.paymentMethod === 'Online'} onChange={handleChange} />
                    Pay Online
                  </label> */}
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full mt-6 bg-brand-dark text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-50">
                <FaLock /> {isSubmitting ? 'Processing...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-line h-fit">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>
            <div className="flex gap-4 mb-6">
              <img src={product.image} alt={product.name} className="w-20 h-20 object-contain bg-gray-50 rounded-lg p-2" />
              <div>
                <h3 className="font-bold text-sm leading-snug">{product.name}</h3>
                <p className="text-gray-500 text-xs mt-1">Qty: 1</p>
              </div>
            </div>
            
            <div className="space-y-3 text-sm border-t pt-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{product.price.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="text-green-600 font-semibold">Free</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-3 mt-3">
                <span>Total</span>
                <span>₹{product.price.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}