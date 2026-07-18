import React from "react";
import CouponCard from "./CouponCard";

const CouponSection = ({ 
  couponCode, 
  setCouponCode, 
  appliedCoupon, 
  setAppliedCoupon,
  showCouponSuggestions,
  setShowCouponSuggestions,
  coupons,
  subtotal
}) => {
  const applyCoupon = (coupon) => {
    if (subtotal >= coupon.minAmount) {
      setAppliedCoupon(coupon);
      setCouponCode(coupon.code);
      setShowCouponSuggestions(false);
    }
  };

  return (
    <div className="bg-fashion-cream/30 backdrop-blur-xl rounded-3xl p-6 shadow-lg border border-fashion-gold/30 animate-slideIn w-full max-w-xl mx-auto">
      <h3 className="text-xl font-bold text-fashion-brown mb-4 flex items-center">
        <span className="mr-2">🎫</span>
        Apply Coupon
      </h3>
      
      <div className="relative mb-4">
        <input
          type="text"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
          onFocus={() => setShowCouponSuggestions(true)}
          placeholder="Enter coupon code"
          className="w-full px-4 py-3 bg-white/70 border-2 border-fashion-gold/30 rounded-2xl font-medium placeholder-gray-400 focus:border-fashion-gold focus:bg-white focus:outline-none transition-all duration-300"
        />
        <button
          onClick={() => {
            const found = coupons.find(c => c.code.toLowerCase() === couponCode.toLowerCase());
            if (found && subtotal >= found.minAmount) {
              applyCoupon(found);
            }
          }}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-1 bg-gradient-to-r from-fashion-gold to-yellow-500 text-white font-bold rounded-xl text-sm hover:from-yellow-600 hover:to-fashion-gold transition-all duration-300"
        >
          Apply
        </button>
      </div>

      {showCouponSuggestions && (
        <div className="space-y-2 mb-4 animate-slideIn">
          <p className="text-sm font-semibold text-fashion-brown">Available Coupons:</p>
          {coupons.map((coupon) => (
            <CouponCard 
              key={coupon.code} 
              coupon={coupon} 
              subtotal={subtotal} 
              onApply={applyCoupon} 
            />
          ))}
        </div>
      )}

      {appliedCoupon && (
        <div className="p-3 bg-fashion-gold/10 border-2 border-fashion-gold/40 rounded-xl animate-slideIn">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
            <span className="font-bold text-fashion-brown">{appliedCoupon.code} Applied!</span>
            <button 
              onClick={() => {
                setAppliedCoupon(null);
                setCouponCode('');
              }}
              className="text-fashion-gold hover:text-yellow-600 font-bold"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponSection;
