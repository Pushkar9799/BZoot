import { motion } from "framer-motion";
import { Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  id: string;
  title: string;
  basePrice: number;
  comparePrice?: number;
  image?: string;
  images?: { url: string }[];
  category: string;
  subcategory?: string;
  isFeatured?: boolean;
  isFavorite?: boolean;
  discountPercentage?: number;
}

const ProductCard = ({
  id,
  title,
  basePrice,
  comparePrice,
  image,
  images,
  category,
  subcategory,
  isFeatured = false,
  isFavorite = false,
  discountPercentage,
}: ProductCardProps) => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorited, setIsFavorited] = useState(isFavorite);
  const [isAnimating, setIsAnimating] = useState(false);

  const displayImage =
    (images && images.length > 0 && images[0].url) || image || "/placeholder.jpg";

  const discount =
    discountPercentage ??
    (comparePrice && comparePrice > basePrice
      ? Math.round(((comparePrice - basePrice) / comparePrice) * 100)
      : 0);

  // ----------------------------
  // Separate Add to Cart function
  // ----------------------------
  const addToCart = async () => {
    console.log("Quick Add clicked for product:", id);

    const res = await fetch(`https://api.bzoot.com/api/products/${id}`);
      if (!res.ok) throw new Error("Failed to fetch product");

      let response=await res.json();

    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);

    try {
      const res = await fetch("https://api.bzoot.com/api/user/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: id,
          color: response.variants[0].color, // replace with selectedColor if needed
          size: response.variants[0].sizes[0].size,  // replace with selectedSize if needed
          quantity: 1,
        }),
      });

      if (!res.ok) {
        showError("Failed to add product to cart");
        return;
      }

      const data = await res.json();
      showSuccess("Added to cart:", data);
      console.log("Add to cart response:", data);
    } catch (err: any) {
      showError(`❌ Error adding to cart: ${err.message}`);
      console.error(err);
    }
  };

  return (
    <motion.div
      className="card-product group cursor-pointer relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() =>
        navigate(`/product/${id}`, {
          state: {
            product: { id, title, basePrice, comparePrice, image, images, category, subcategory, isFeatured, isFavorite, discountPercentage },
          },
        })
      }
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -8 }}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden aspect-square">
        <img
          src={displayImage}
          alt={title}
          className="w-full h-full object-cover transition-smooth group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {isFeatured && (
            <span className="bg-fashion-gold text-white text-xs font-medium px-3 py-1 rounded-full">
              Featured
            </span>
          )}
          {discount > 0 && (
            <span className="bg-destructive text-white text-xs font-medium px-3 py-1 rounded-full">
              -{discount}%
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <motion.button
            className={`p-2 rounded-full backdrop-blur-sm transition-smooth ${
              isFavorited
                ? "bg-fashion-gold text-white"
                : "bg-white/80 text-foreground hover:bg-fashion-gold hover:text-white"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setIsFavorited(!isFavorited);
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Heart className="w-4 h-4" fill={isFavorited ? "currentColor" : "none"} />
          </motion.button>
        </div>

        {/* Quick Add Button */}
        <motion.div
          className="absolute bottom-4 left-4 right-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
          transition={{ duration: 0.3 }}
        >
          <motion.button
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium transition-smooth hover:bg-fashion-brown flex items-center justify-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.stopPropagation();
              addToCart();
            }}
          >
            <ShoppingBag className="w-4 h-4" />
            {isAnimating ? "Adding..." : "Quick Add"}
          </motion.button>
        </motion.div>
      </div>

      {/* Product Info */}
      <div className="p-6">
        <p className="text-muted-foreground text-sm font-medium mb-2 uppercase tracking-wide">
          {subcategory || category}
        </p>
        <h3 className="font-playfair font-medium text-lg mb-3 group-hover:text-fashion-brown transition-smooth">
          {title}
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold text-foreground">₹{basePrice}</span>
          {comparePrice && (
            <span className="text-lg text-muted-foreground line-through">₹{comparePrice}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
