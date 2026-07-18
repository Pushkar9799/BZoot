import React from "react";

const CartItem = ({ item, onUpdateQuantity }) => {
  return (
    <div className="bg-fashion-cream/60 backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-lg border border-fashion-gold/30 transform hover:scale-[1.02] transition-all duration-300 animate-slideIn">
      <div className="flex flex-col sm:flex-row items-center sm:items-start sm:space-x-4 space-y-4 sm:space-y-0">
        {/* Product Image or Emoji */}
        <div className="text-5xl sm:text-6xl">{item.image[0].url}</div>

        {/* Product Details */}
        <div className="flex-1 w-full">
          {/* Top Row: Name & Remove Button */}
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-fashion-brown">
                {item.name}
              </h3>
              <p className="text-sm text-fashion-brown/70 font-medium">
                {item.brand} • {item.color} • {item.size}
              </p>
            </div>
            <button
              onClick={() => onUpdateQuantity(item.id, 0)}
              className="text-fashion-brown/50 hover:text-red-500 transition-colors duration-300 p-2 hover:bg-red-50 rounded-full"
              aria-label="Remove item"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>

          {/* Bottom Row: Price & Quantity Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
            {/* Price Section */}
            <div className="flex items-center space-x-2">
              <span className="text-xl sm:text-2xl font-bold text-fashion-brown">
                ₹{item.price.toLocaleString()}
              </span>
              <span className="text-base sm:text-lg text-gray-500 line-through">
                ₹{item.originalPrice.toLocaleString()}
              </span>
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
                {Math.round((1 - item.price / item.originalPrice) * 100)}% OFF
              </span>
            </div>

            {/* Quantity Section */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-fashion-cream hover:bg-fashion-gold/20 flex items-center justify-center transition-colors duration-300 font-bold text-fashion-brown disabled:opacity-50"
              >
                -
              </button>
              <span className="w-8 text-center font-bold text-base sm:text-lg text-fashion-brown">
                {item.quantity}
              </span>
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-fashion-brown hover:bg-fashion-brown/80 text-white flex items-center justify-center transition-colors duration-300 font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
