import Navbar from '@/components/layout/Navbar';
import HeroSection from '@/components/sections/HeroSection';
import FeaturedProducts from '@/components/sections/Luxury';
import Exclusive from '@/components/sections/Exclusive';
import General from '@/components/sections/General';
import Newsletter from '@/components/sections/Newsletter';
import Kolapuri from '@/components/sections/Kolapuri';
import { motion } from 'framer-motion';
import { showSuccess, showError } from "@/utils/toastService";

const Index = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen"
    >
      <Navbar />
      <main>
        <HeroSection />
        <FeaturedProducts />
        <Exclusive />
        <General />
        <Kolapuri />
        <Newsletter />
      </main>
    </motion.div>
  );
};

export default Index;
