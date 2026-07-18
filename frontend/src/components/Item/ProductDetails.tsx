import React from "react";
import { Plus, Minus } from "lucide-react";
import { showSuccess, showError } from "@/utils/toastService";

interface ProductDetailsProps {
  product: any;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  selectedSize: string;
  setSelectedSize: (size: string) => void;
  quantity: number;
  setQuantity: (qty: number) => void;
  addToCart: () => void;
  isAnimating?: boolean;
}

const ProductDetails = ({
  product,
  selectedColor,
  setSelectedColor,
  selectedSize,
  setSelectedSize,
  quantity,
  setQuantity,
  addToCart,
}: ProductDetailsProps) => {
  const selectedVariant =
    product.variants?.find((v: any) => v.color === selectedColor) ||
    product.variants?.[0] ||
    {};

  const sizes =
    selectedVariant?.sizes?.map((s: any) =>
      typeof s === "string"
        ? { size: s, price: selectedVariant.price ?? product.basePrice }
        : s
    ) || [{ size: "M", price: product.basePrice }];

  const selectedSizeObj =
    sizes.find((s: any) => s.size === selectedSize) || sizes[0];

  const basePrice = selectedSizeObj?.price ?? product.basePrice;

  return (
    <div className="space-y-6 p-6 rounded-2xl shadow-md border border-gray-200 text-gray-800">
      {/* Title & Brand */}
      <div>
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            {product.title}
          </h1>
          <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
            {product.brand || "Brand"}
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center space-x-3">
          <span className="text-2xl font-bold text-gray-900">
            ₹{basePrice.toLocaleString("en-IN")}
          </span>
          {product.comparePrice > basePrice && (
            <span className="text-base text-gray-400 line-through">
              ₹{product.comparePrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-700 leading-relaxed p-3 rounded-lg border border-gray-100">
        {product.description || "Elegant craftsmanship and modern design."}
      </p>

      {/* Color Selection */}
      {product.variants?.length > 0 && (
        <div>
          <h3 className="text-base font-medium text-gray-900 mb-3">Color</h3>
          <div className="flex space-x-2 flex-wrap">
            {product.variants.map((variant: any) => (
              <button
                key={variant.color}
                onClick={() => setSelectedColor(variant.color)}
                className={`px-4 py-2 rounded-lg border text-sm transition-all ${
                  selectedColor === variant.color
                    ? "border-gray-800 bg-gray-800 text-white"
                    : "border-gray-200 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {variant.color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size Selection */}
      {sizes.length > 0 && (
        <div>
          <h3 className="text-base font-medium text-gray-900 mb-3">Size</h3>
          <div className="flex space-x-2 flex-wrap">
            {sizes.map((sizeObj: any) => (
              <button
                key={sizeObj.size}
                onClick={() => setSelectedSize(sizeObj.size)}
                className={`px-4 py-2 rounded-lg border text-sm transition-all ${
                  selectedSize === sizeObj.size
                    ? "border-gray-800 bg-gray-800 text-white"
                    : "border-gray-200 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {sizeObj.size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div>
        <h3 className="text-base font-medium text-gray-900 mb-3">Quantity</h3>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="p-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            <Minus size={16} />
          </button>
          <span className="w-12 text-center font-semibold text-gray-900">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="p-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Add to Cart Button */}
      <button
        onClick={addToCart}
        className="w-full bg-gray-900 text-white py-3 px-6 rounded-xl font-semibold hover:bg-gray-800 transition-all duration-200"
      >
        Add to Cart - ₹{(basePrice * quantity).toLocaleString("en-IN")}
      </button>
    </div>
  );
};

export default ProductDetails;
