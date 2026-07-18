import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import axios from "axios";
import ProductCard from "@/components/ui/ProductCard";
import { showSuccess, showError } from "@/utils/toastService";

const Luxury = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("https://api.bzoot.com/api/home/luxary");
        const homeData = response.data;

        if (homeData && Array.isArray(homeData)) {
          setProducts(homeData.slice(0, 4)); // first 4 items
        } else {
          throw new Error("Products data not found in response");
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError("Unable to load featured products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardsRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          stagger: 0.2,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [products]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center bg-gradient-to-br from-background to-fashion-cream/30"
    >
      <div className="container-custom w-full">
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-fashion-gold/10 rounded-full px-6 py-2 mb-6"
          >
            <span className="text-2xl font-medium text-fashion-brown uppercase tracking-wide">
              Luxury Collection
            </span>
          </motion.div>
        </div>

        {/* Loading / Error / Products */}
        {loading ? (
          <p className="text-center text-muted-foreground">Loading products...</p>
        ) : error ? (
          <p className="text-center text-red-500">{error}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {products.map((product, index) => (
              <div
                key={product.id || index}
                ref={(el) => {
                  if (el) cardsRef.current[index] = el;
                }}
              >
                <ProductCard {...product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Luxury;
