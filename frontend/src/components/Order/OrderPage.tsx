import React, { useState, useEffect } from 'react';
//import { showError } from "../utils/toastService";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  RefreshCw,
  LocateFixed,
  Loader2,
} from 'lucide-react';
import ReplaceModal from './ReplaceModal';
import { showSuccess, showError } from "@/utils/toastService";

const OrderPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingLoading, setTrackingLoading] = useState(null);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingData, setTrackingData] = useState([]);
  const [showTracking, setShowTracking] = useState(null);

  const getUserIdAndFetchOrders = async () => {
    try {
      const userRes = await fetch('https://api.bzoot.com/api/auth/me', { credentials: 'include' });
      const userData = await userRes.json();
      if (!userData?.data?._id) throw new Error('User not logged in');

      const orderRes = await fetch(
        `https://api.bzoot.com/api/orders/user/${userData.data._id}`,
        { credentials: 'include' }
      );
      const orderData = await orderRes.json();

      setOrders(orderData.success ? orderData.orders : []);
    } catch (err) {
      showError('Error fetching user or orders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    getUserIdAndFetchOrders();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'shipped': return <Truck className="w-5 h-5 text-blue-500" />;
      case 'processing': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-100/30 text-green-700 border border-green-400/40';
      case 'shipped': return 'bg-blue-100/30 text-blue-700 border border-blue-400/40';
      case 'processing': return 'bg-yellow-100/30 text-yellow-700 border border-yellow-400/40';
      case 'cancelled': return 'bg-red-100/30 text-red-700 border border-red-400/40';
      default: return 'bg-gray-100/30 text-gray-700 border border-gray-400/40';
    }
  };

  const handleTrackOrder = async (orderId) => {
    try {
      setTrackingLoading(orderId);
      const res = await fetch(`https://api.bzoot.com/api/orders/track/${orderId}`, {
        credentials: 'include',
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Tracking failed');

      setTrackingData(data.data.tracking || []);
      setShowTracking(orderId);
    } catch (err) {
      showError('Failed to fetch tracking info. Please try again.');
    } finally {
      setTrackingLoading(null);
    }
  };

  const handleReplaceOrder = (order) => {
    setSelectedOrder(order);
    setShowReplaceModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-fashion-cream">
        <Loader2 className="h-10 w-10 text-fashion-brown animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-fashion-cream py-10">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-fashion-brown mb-6 text-center tracking-wide">
          My Orders
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white/40 backdrop-blur-md border border-fashion-gold/40 rounded-2xl p-12 text-center shadow-lg">
            <Package className="w-12 h-12 mx-auto text-fashion-brown mb-4" />
            <h3 className="text-lg font-semibold text-gray-800">No orders found</h3>
            <p className="text-gray-600 mb-6">You have no orders yet.</p>
            <a
              href="/"
              className="inline-block px-6 py-2 rounded-xl bg-fashion-brown text-white hover:bg-fashion-gold transition"
            >
              Start Shopping
            </a>
          </div>
        ) : (
          orders.map(order => (
            <div
              key={order._id}
              className={`bg-white/40 backdrop-blur-md rounded-2xl shadow-lg p-6 mb-6 border border-fashion-gold/30 ${
                order.paymentInfo?.status === 'pending' ? 'ring-2 ring-red-400/70' : ''
              }`}
            >
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="text-fashion-brown font-semibold">Order #{order.orderNumber}</p>
                  <p className="text-sm text-gray-600">
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div
                  className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm capitalize ${getStatusColor(order.orderStatus)}`}
                >
                  {getStatusIcon(order.orderStatus)}
                  {order.orderStatus}
                </div>
              </div>

              <div className="text-sm text-gray-700 mb-4 space-y-1">
                <p>
                  <strong>Delivery To:</strong> {order.shippingAddress?.fullName}, {order.shippingAddress?.addressLine1}, {order.shippingAddress?.city}
                </p>
                <p><strong>Carrier:</strong> {order.shippingCarrier}</p>
                <p><strong>Tracking Id:</strong> {order.trackingNumber}</p>
                <p><strong>Amount:</strong> ₹{order.totalPrice}</p>
                <p><strong>Payment:</strong> {order.paymentInfo?.status || 'N/A'}</p>
              </div>

              {order.paymentInfo?.status === "pending" && (
                <div className="text-red-600 font-semibold mb-2">Pending Payment</div>
              )}

              {order.paymentInfo?.status !== "pending" && (
                <div className="flex gap-3 flex-wrap">
                  <button
                    className="flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-xl bg-fashion-brown text-white hover:bg-fashion-gold transition disabled:opacity-50"
                    onClick={() => handleTrackOrder(order._id)}
                    disabled={trackingLoading === order._id}
                  >
                    {trackingLoading === order._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <LocateFixed className="w-4 h-4" />
                    )}
                    {trackingLoading === order._id ? 'Tracking...' : 'Track Order'}
                  </button>

                  <button
                    className="flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-xl border border-fashion-brown text-fashion-brown hover:bg-fashion-brown hover:text-white transition"
                    onClick={() => handleReplaceOrder(order)}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Replace
                  </button>
                </div>
              )}

              {showTracking === order._id && trackingData.length > 0 && (
                <div className="mt-4 bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-fashion-gold/20 space-y-3">
                  <h4 className="font-semibold text-fashion-brown mb-2">Tracking History:</h4>
                  {trackingData.map((t, idx) => (
                    <div
                      key={t._id || idx}
                      className="flex flex-col md:flex-row justify-between items-start md:items-center text-sm bg-white/70 p-3 rounded-lg shadow-sm border border-gray-200"
                    >
                      <div className="flex gap-2 items-center">
                        <span className="capitalize font-medium">{t.status}</span>
                        {t.message && <span className="text-gray-500">{t.message}</span>}
                      </div>
                      <div className="text-gray-600 text-xs md:text-sm">
                        {t.location && <span>📍 {t.location} </span>}
                        {t.timestamp && <span> | {new Date(t.timestamp).toLocaleString()} </span>}
                        {t.shippingCarrier && <span> | 🚚 {t.shippingCarrier} </span>}
                        {t.trackingNumber && <span> | # {t.trackingNumber}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {showReplaceModal && selectedOrder && (
        <ReplaceModal
          onClose={() => setShowReplaceModal(false)}
          orderId={selectedOrder._id}
          orderNumber={selectedOrder.orderNumber}
          phone={selectedOrder.customerInfo?.phone}
        />
      )}
    </div>
  );
};

export default OrderPage;
