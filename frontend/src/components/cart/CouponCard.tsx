import React from "react";

const CouponCard = ({ coupon, subtotal, onApply }) => {
  const isEligible = subtotal >= coupon.minAmount;

  return (
    <button
      onClick={() => isEligible && onApply(coupon)}
      disabled={!isEligible}
      className={`w-full p-3 rounded-xl text-left transition-all duration-300 ${
        isEligible
          ? "bg-fashion-cream/70 border-2 border-fashion-gold/40 hover:bg-fashion-cream cursor-pointer"
          : "bg-gray-100 border-2 border-gray-200 opacity-50 cursor-not-allowed"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
        <div>
          <span className="font-bold text-fashion-brown">{coupon.code}</span>
          <p className="text-xs text-fashion-brown/70">
            Min. ₹{coupon.minAmount.toLocaleString()}
          </p>
        </div>
        <span
          className={`font-bold ${
            isEligible ? "text-fashion-gold" : "text-gray-500"
          }`}
        >
          {coupon.discount}% OFF
        </span>
      </div>
    </button>
  );
};

export default CouponCard;
