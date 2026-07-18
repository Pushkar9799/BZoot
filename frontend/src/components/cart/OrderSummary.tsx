import React from "react";
import { showSuccess, showError } from "@/utils/toastService";

const OrderSummary = ({ 
  cartItems, 
  subtotal, 
  savings, 
  couponDiscount, 
  shippingDisplay = 199,
  total,
  onCheckout
}) => {
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Shipping is free if there is 1 or more item
  const shipping = itemCount >= 1 ? 0 : shippingDisplay;

  let discountLabel = "";
  if (itemCount >= 5) discountLabel = "Bulk Discount (30%)";
  else if (itemCount >= 4) discountLabel = "Bulk Discount (20%)";
  else if (itemCount >= 2) discountLabel = "Bulk Discount (10%)";

  return (
    <div className="bg-fashion-cream/70 backdrop-blur-xl rounded-3xl p-6 shadow-lg border border-fashion-gold/30 animate-slideIn w-full max-w-md mx-auto md:max-w-full md:p-8">
      <h3 className="text-xl font-bold text-fashion-brown mb-4">Order Summary</h3>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm sm:text-base">
          <span className="text-fashion-brown/70">Subtotal ({itemCount} items)</span>
          <span className="font-semibold text-fashion-brown">₹{subtotal.toLocaleString()}</span>
        </div>

        {couponDiscount > 0 && (
          <div className="flex justify-between text-sm sm:text-base text-green-700">
            <span>{discountLabel}</span>
            <span className="font-semibold">-₹{couponDiscount.toLocaleString()}</span>
          </div>
        )}

        <div className="flex justify-between text-sm sm:text-base">
          <span className="text-fashion-brown/70">Shipping</span>
          <span className="font-semibold text-fashion-brown">
            {shipping === 0 ? (
              <>
                <span className="line-through text-gray-400 mr-2">₹{shippingDisplay}</span>
                <span className="text-green-700">FREE</span>
              </>
            ) : (
              `₹${shipping.toLocaleString()}`
            )}
          </span>
        </div>

        <div className="border-t border-fashion-gold/30 pt-3 flex justify-between text-lg sm:text-xl font-bold text-fashion-brown">
          <span>Total</span>
          <span>₹{total.toLocaleString()}</span>
        </div>
      </div>

      <button
        onClick={onCheckout}
        className="w-full py-3 sm:py-4 bg-gradient-to-r from-fashion-gold to-yellow-500 text-white font-bold rounded-2xl shadow-lg hover:from-fashion-brown hover:to-fashion-gold hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center space-x-2 text-sm sm:text-base"
      >
        <span>Proceed to Checkout</span>
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </button>
    </div>
  );
};

export default OrderSummary;
