import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import axios from "axios";
import Navbar from "@/components/layout/Navbar";
import ProductCard from "@/components/ui/ProductCard";
import { Crown, Star, Gift, Truck, Shield, Award } from "lucide-react";
import { showSuccess, showError } from "@/utils/toastService";

const Collection = () => {
  const [products, setProducts] = useState([]);
  const heroRef = useRef<HTMLDivElement | null>(null);

  // ✅ Fetch data from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("https://api.bzoot.com/api/home/general"); // replace with your API endpoint
        setProducts(res.data);
      } catch (error) {
        console.error("Error fetching collection products:", error);
      }
    };
    fetchProducts();
  }, []);

  // ✅ Hero Animation using GSAP
  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current.children,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.2,
          ease: "power3.out",
        }
      );
    }
  }, []);

  const features = [
    { icon: Crown, text: "Curated Luxury Collection" },
    { icon: Star, text: "Top-Rated Designers" },
    { icon: Gift, text: "Exclusive Limited Editions" },
    { icon: Truck, text: "Free Worldwide Shipping" },
    { icon: Shield, text: "Secure & Authentic" },
    { icon: Award, text: "Premium Craftsmanship" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <Navbar />

      {/* Hero Section */}
      <section className="text-center py-24" ref={heroRef}>
        <motion.h1
          className="text-5xl font-extrabold text-amber-800 tracking-tight"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Discover Our Exclusive Collection
        </motion.h1>
        <p className="mt-4 text-lg text-gray-700 max-w-2xl mx-auto">
          Experience timeless craftsmanship and elegance in our curated luxury collection.
        </p>
      </section>

      {/* Features Section */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 px-6 md:px-20 mb-12">
        {features.map(({ icon: Icon, text }, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.05 }}
            className="flex flex-col items-center justify-center bg-white rounded-2xl p-6 shadow-md border border-amber-100"
          >
            <Icon className="w-8 h-8 text-amber-700 mb-2" />
            <p className="text-gray-700 font-medium">{text}</p>
          </motion.div>
        ))}
      </div>

      {/* Products Section */}
      <section className="px-6 md:px-20 py-12">
        <h2 className="text-3xl font-semibold text-center text-amber-800 mb-10">
          Handpicked for You
        </h2>

        {products.length === 0 ? (
          <p className="text-center text-gray-500">Loading collection items...</p>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product: any, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm">
        © {new Date().getFullYear()} Luxury Collection. All rights reserved.
      </footer>
    </div>
  );
};

export default Collection;
