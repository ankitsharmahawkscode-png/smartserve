import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { FaBox, FaTruck, FaCheckCircle, FaClock, FaTimesCircle } from 'react-icons/fa';

const STATUS_META = {
  Processing: { icon: FaClock, color: 'text-yellow-600 bg-yellow-50 border-yellow-200', label: 'Order Placed' },
  Shipped: { icon: FaTruck, color: 'text-blue-600 bg-blue-50 border-blue-200', label: 'Out for Delivery' },
  Delivered: { icon: FaCheckCircle, color: 'text-green-600 bg-green-50 border-green-200', label: 'Delivered' },
  Cancelled: { icon: FaTimesCircle, color: 'text-red-600 bg-red-50 border-red-200', label: 'Cancelled' },
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/shop/orders/myorders');
        setOrders(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load orders.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading orders...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <FaBox className="text-brand" /> My Orders
      </h1>

      {orders.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border">
          <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
          <Link to="/shop" className="bg-brand-dark text-white px-5 py-2 rounded-xl font-bold">
            Shop Now
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => {
          const meta = STATUS_META[order.orderStatus] || STATUS_META.Processing;
          const Icon = meta.icon;
          return (
            <div key={order._id} className="bg-white rounded-2xl border p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-mono text-xs text-gray-500">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${meta.color}`}>
                  <Icon /> {meta.label}
                </span>
              </div>

              <div className="space-y-2 mb-3">
                {order.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-sm text-gray-700">
                    <span>{it.name} × {it.quantity}</span>
                    <span>₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center border-t pt-3">
                <span className="text-xs text-gray-500">
                  {order.paymentMethod} · {order.paymentStatus}
                </span>
                <span className="font-bold text-lg">
                  ₹{order.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Delivery progress bar */}
              {order.orderStatus !== 'Cancelled' && (
                <div className="mt-4 pt-3 border-t">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>Placed</span>
                    <span>Shipped</span>
                    <span>Delivered</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <div className={`flex-1 h-1 ${order.orderStatus !== 'Processing' ? 'bg-green-500' : 'bg-gray-200'}`} />
                    <div className={`w-2 h-2 rounded-full ${order.orderStatus !== 'Processing' ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <div className={`flex-1 h-1 ${order.orderStatus === 'Delivered' ? 'bg-green-500' : 'bg-gray-200'}`} />
                    <div className={`w-2 h-2 rounded-full ${order.orderStatus === 'Delivered' ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}