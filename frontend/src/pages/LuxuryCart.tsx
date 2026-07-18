import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Background from "../components/cart/Background";
import CartItem from "../components/cart/CartItem";
import OrderSummary from "../components/cart/OrderSummary";
import PageHeader from "../components/cart/PageHeader";
import Navbar from "../components/layout/Navbar";
import { showSuccess, showError } from "@/utils/toastService";

export default function LuxuryCart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Track if update/delete/add action is running to disable UI buttons during requests
  const [actionLoading, setActionLoading] = useState(false);

  const navigate = useNavigate();

  const handleCheckout = () => navigate("/address");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await fetch("https://api.bzoot.com/api/user/cart", {
          method: "GET",
          credentials: "include",
        });

        const res = await response.json();

        const items = Array.isArray(res.data?.items) ? res.data.items : [];

        const normalizedItems = items.map((item) => {
          const product = item.product || {};
          const variant = item.variant || {};

          return {
            id: item._id || Date.now(),
            productId: product._id || "",
            name: product.title || "Unnamed Item",
            brand: product.brand || "BRAND",
            price: product.basePrice || 0,
            originalPrice: product.comparePrice || product.basePrice || 0,
            quantity: item.quantity || 1,
            image:
              Array.isArray(product.images) && product.images.length > 0
                ? product.images[0].url
                : "/default-product.png",
            color: variant.color || "Default",
            size: variant.size || "Standard",
          };
        });

        setCartItems(normalizedItems);
      } catch (error) {
        console.error("Error fetching cart:", error);
        console.error("Failed to load your cart. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [navigate]);

  const updateQuantity = async (id, newQuantity) => {
    if (newQuantity < 0) return;

    const item = cartItems.find((i) => i.id === id);
    if (!item) return;

    if (newQuantity === 0) {
      await deleteItem(id);
      return;
    }

    setCartItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: newQuantity } : i))
    );

    setActionLoading(true);
    try {
      const res = await fetch("https://api.bzoot.com/api/user/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: item.productId,
          color: item.color,
          size: item.size,
          quantity: newQuantity,
        }),
      });
      if (!res.ok) throw new Error("Failed to update quantity on server");
    } catch (err) {
      console.error("Failed to update quantity. Please try again.");
      console.error("Sync failed:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const deleteItem = async (id) => {
    const item = cartItems.find((i) => i.id === id);
    if (!item) return;

    setCartItems((prev) => prev.filter((i) => i.id !== id));

    setActionLoading(true);
    try {
      const res = await fetch("https://api.bzoot.com/api/user/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: item.productId,
          color: item.color,
          size: item.size,
        }),
      });
      if (!res.ok) throw new Error("Failed to delete item on server");
    } catch (err) {
      console.error     ("Failed to delete item. Please try again.");
      console.error("Delete error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // --------- Calculations ---------
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const savings = cartItems.reduce(
    (sum, item) =>
      sum + (item.originalPrice - item.price) * item.quantity,
    0
  );
  const totalQuantity = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  let quantityBasedDiscount = 0;
  let shippingCharge = 0;
  const shippingDisplay = 0;

  if (totalQuantity >= 5) {
    quantityBasedDiscount = subtotal * 0.3;
    shippingCharge = 0;
  } else if (totalQuantity >= 4) {
    quantityBasedDiscount = subtotal * 0.2;
  } else if (totalQuantity >= 2) {
    quantityBasedDiscount = subtotal * 0.1;
  }

  const total = subtotal - quantityBasedDiscount + shippingCharge;

  // --------- Render ---------
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-fashion-cream/30 relative overflow-hidden">
      <Navbar />
      <Background />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8 mt-[10vh]">
        <PageHeader />

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6 bg-white/60 backdrop-blur-md rounded-2xl shadow-lg p-6">
            {loading ? (
              <div className="text-fashion-brown text-center py-10">
                Loading your cart...
              </div>
            ) : cartItems.length > 0 ? (
              cartItems.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onDelete={deleteItem}
                  disabled={actionLoading}
                />
              ))
            ) : (
              <div className="text-fashion-brown text-center py-10">
                Your cart is empty.
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="space-y-6 bg-white/70 backdrop-blur-md rounded-xl shadow-xl p-6 border border-fashion-gold/20">
            <OrderSummary
              cartItems={cartItems}
              subtotal={subtotal}
              savings={savings}
              appliedCoupon={null}
              couponDiscount={quantityBasedDiscount}
              shipping={shippingCharge}
              shippingDisplay={shippingDisplay}
              total={total}
              onCheckout={handleCheckout}
              disabled={actionLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
