import React, { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Navbar from "../layout/Navbar";
import ProductImageGallery from "../Item/ProductImageGallery";
import ProductDetails from "../Item/ProductDetails";
import { showSuccess, showError } from "@/utils/toastService";
// import {
//   showSuccess,
//   showError,
//   showWarning,
//   showInfo,
// } from "../utils/toastService";

interface VariantSize {
  size?: string;
}

interface Variant {
  color?: string;
  sizes?: (string | VariantSize)[];
}

interface Product {
  _id: string;
  id?: string;
  images: string[];
  variants?: Variant[];
  [key: string]: any;
}

export default function ProductPageWrapper() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(
    (state as any)?.product || null
  );
  const [loading, setLoading] = useState<boolean>(!(state as any)?.product);
  const [error, setError] = useState<string | null>(null);

  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(`https://api.bzoot.com/api/products/${id}`);
        if (!res.ok) throw new Error("Failed to fetch product");

        const data: Product = await res.json();
        console.log("✅ Fetched product data:", data);

        setProduct(data);
        setSelectedColor(data?.variants?.[0]?.color || "Default Color");
        setSelectedSize(
          (data?.variants?.[0]?.sizes?.[0] as VariantSize)?.size ||
            (data?.variants?.[0]?.sizes?.[0] as string) ||
            "M"
        );
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const nextImage = () => {
    if (!product) return;
    setCurrentImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    if (!product) return;
    setCurrentImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const addToCart = async () => {
    if (!product) return;

    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);

    try {
      const res = await fetch("https://api.bzoot.com/api/user/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: product.id,
          color: selectedColor,
          size: selectedSize,
          quantity: quantity,
        }),
      });

      if (!res.ok) {
        showError("Failed to add product to cart");
      }

      const data = await res.json();
      showSuccess("Added to cart:", data);
    } catch (err: any) {
      showError("❌ Error adding to cart:", err.message);
    }
  };

  if (loading) {
    return (
      <p className="text-center mt-20 text-muted-foreground font-inter">
        Loading product...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-center mt-20 text-destructive font-inter">
        ❌ {error}. Please go back.
      </p>
    );
  }

  if (!product) {
    return (
      <p className="text-center mt-20 text-destructive font-inter">
        ❌ Product not found.
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar isScrolled={true} showBrandInNav={true} navbarTouched={true} />
      <div className="mt-[10vh]">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors mb-8 font-inter"
          >
            <ArrowLeft size={20} />
            <span>Back to Collection</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <ProductImageGallery
              product={product}
              currentImageIndex={currentImageIndex}
              setCurrentImageIndex={setCurrentImageIndex}
              nextImage={nextImage}
              prevImage={prevImage}
            />

            <ProductDetails
              product={product}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              quantity={quantity}
              setQuantity={setQuantity}
              addToCart={addToCart}
              isAnimating={isAnimating}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
