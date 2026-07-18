import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import axios from "axios";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/ui/ProductCard";
import { Crown, Star, Gift, Truck, Shield, Award } from "lucide-react";
import productBlazer from "@/assets/product-blazer.jpg";
import { showSuccess, showError } from "@/utils/toastService";

const ExclusiveDesigns = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Fetch luxury (exclusive) products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("https://api.bzoot.com/api/home/exclusive");
        const data = response.data;
        if (Array.isArray(data)) {
          setProducts(data.slice(0, 4)); // show only first 4 items
        } else {
          throw new Error("Invalid product data");
        }
      } catch (err) {
        console.error("Failed to fetch luxury products:", err);
        setError("Unable to load exclusive designs. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ✅ GSAP animation for cards
  useEffect(() => {
    if (products.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardsRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.2 }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [products]);

  const exclusiveFeatures = [
    {
      icon: Crown,
      title: "Masterpiece Craftsmanship",
      description: "Every design is curated by artisans blending heritage with innovation.",
    },
    {
      icon: Star,
      title: "Limited Editions",
      description: "Own rare and timeless designs available only at भारतीय शैली.",
    },
    {
      icon: Gift,
      title: "Tailored Experience",
      description: "Personalized recommendations and luxury consultation for you.",
    },
    {
      icon: Truck,
      title: "Seamless Delivery",
      description: "Safely packed and delivered to your doorstep with care.",
    },
    {
      icon: Shield,
      title: "Assured Authenticity",
      description: "Certified exclusive designs crafted from genuine materials.",
    },
    {
      icon: Award,
      title: "Artistic Heritage",
      description: "Celebrating the finest blend of traditional art and modern luxury.",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-background"
    >
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-fashion-gold/20 to-fashion-brown/20 py-24 text-center">
        <div className="container-custom">
          <div className="flex justify-center items-center mb-6">
            <Star className="w-12 h-12 text-fashion-gold mr-4" />
            <h1 className="text-hero text-foreground font-playfair">Exclusive Designs</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Explore a world of elegance — where every design tells a story of artistry, exclusivity, and sophistication.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center">
              <Crown className="w-4 h-4 mr-2 text-fashion-gold" /> Crafted by Experts
            </span>
            <span className="flex items-center">
              <Shield className="w-4 h-4 mr-2 text-fashion-gold" /> 100% Authentic
            </span>
            <span className="flex items-center">
              <Award className="w-4 h-4 mr-2 text-fashion-gold" /> Award-Winning Artistry
            </span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding bg-background">
        <div className="container-custom text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-display text-foreground mb-6"
          >
            Why Choose Our Exclusive Designs
          </motion.h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-16">
            Our exclusive collection redefines luxury with artistry that embodies passion, culture, and precision.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {exclusiveFeatures.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="card-elegant p-8 text-center"
              >
                <feature.icon className="w-12 h-12 text-fashion-gold mx-auto mb-4" />
                <h3 className="text-title text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Exclusive Products Section */}
      <section
        ref={sectionRef}
        className="section-padding bg-gradient-to-br from-background to-fashion-cream/30"
      >
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-display text-foreground mb-4">Featured Exclusive Pieces</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover our limited-edition designs, crafted for those who appreciate rarity and refinement.
            </p>
          </div>

          {loading ? (
            <p className="text-center text-muted-foreground">Loading exclusive designs...</p>
          ) : error ? (
            <p className="text-center text-red-500">{error}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((product, index) => (
                <div
                  key={product._id || index}
                  ref={(el) => {
                    if (el) cardsRef.current[index] = el;
                  }}
                >
                  <ProductCard
                    id={product._id}
                    title={product.title}
                    basePrice={product.basePrice}
                    comparePrice={product.comparePrice}
                    image={product.images?.[0]?.url || productBlazer}
                    category={product.category || "Exclusive"}
                    subcategory={product.subcategory}
                    isFeatured={product.isFeatured}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-16">
            <motion.button
              className="btn-accent"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Explore Full Exclusive Collection
            </motion.button>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default ExclusiveDesigns;
