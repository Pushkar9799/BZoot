import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import ProductCard from '@/components/ui/ProductCard';
import { Wallet, ThumbsUp, Clock, Truck, RefreshCw, Star } from 'lucide-react';
import productBlazer from '@/assets/product-blazer.jpg';
import productAccessories from '@/assets/product-accessories.jpg';
import { showSuccess, showError } from "@/utils/toastService";

const BudgetFriendly = () => {
  const budgetProducts = [
    {
      id: '1',
      name: 'Cotton Printed Kurta Set',
      price: 1200,
      originalPrice: 2000,
      image: productBlazer,
      category: 'Casual Wear',
      isNew: true,
    },
    {
      id: '2',
      name: 'Artificial Jewelry Set',
      price: 450,
      originalPrice: 800,
      image: productAccessories,
      category: 'Accessories',
    },
    {
      id: '3',
      name: 'Simple Palazzo Set',
      price: 900,
      originalPrice: 1500,
      image: productBlazer,
      category: 'Comfort Wear',
    },
    {
      id: '4',
      name: 'Everyday Dupatta',
      price: 250,
      originalPrice: 450,
      image: productAccessories,
      category: 'Accessories',
      isNew: true,
    },
  ];

  const budgetCategories = [
    {
      name: 'Daily Wear Kurtas',
      priceRange: '₹500 - ₹1,500',
      description: 'Comfortable cotton and rayon kurtas for everyday wear',
      image: productBlazer,
    },
    {
      name: 'Affordable Accessories',
      priceRange: '₹200 - ₹800',
      description: 'Beautiful artificial jewelry and scarves',
      image: productAccessories,
    },
    {
      name: 'Casual Wear Sets',
      priceRange: '₹800 - ₹2,000',
      description: 'Complete coordinated sets for casual occasions',
      image: productBlazer,
    },
    {
      name: 'Student Specials',
      priceRange: '₹300 - ₹1,000',
      description: 'Trendy pieces perfect for college and young professionals',
      image: productAccessories,
    },
  ];

  const budgetFeatures = [
    {
      icon: Wallet,
      title: 'Best Value for Money',
      description: 'Quality fashion at prices that won\'t break the bank',
    },
    {
      icon: ThumbsUp,
      title: 'Quality Assured',
      description: 'Affordable doesn\'t mean compromising on quality',
    },
    {
      icon: Clock,
      title: 'Quick Delivery',
      description: 'Fast shipping across India for urgent needs',
    },
    {
      icon: Truck,
      title: 'Free Shipping',
      description: 'Free delivery on orders above ₹999',
    },
    {
      icon: RefreshCw,
      title: 'Easy Returns',
      description: '7-day hassle-free return policy',
    },
    {
      icon: Star,
      title: 'Customer Favorite',
      description: 'High-rated products loved by thousands',
    },
  ];

  const savingTips = [
    {
      tip: 'Shop During Sales',
      description: 'Get up to 70% off during our seasonal sales and festival offers',
    },
    {
      tip: 'Mix & Match',
      description: 'Create multiple looks with versatile pieces that go together',
    },
    {
      tip: 'Bulk Orders',
      description: 'Order 3 or more items and get additional 10% discount',
    },
    {
      tip: 'Subscribe & Save',
      description: 'Join our newsletter for exclusive discount codes and early access',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen"
    >
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-fashion-sage/20 to-fashion-cream/40 py-24">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="flex items-center justify-center mb-6">
                <Wallet className="w-12 h-12 text-fashion-sage mr-4" />
                <h1 className="text-hero text-foreground">Budget Friendly Fashion</h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                Looking stylish doesn't have to be expensive! Discover our carefully curated collection of 
                affordable Indian fashion that offers great value without compromising on style or quality.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center">
                  <ThumbsUp className="w-4 h-4 mr-2 text-fashion-sage" />
                  Quality Guaranteed
                </span>
                <span className="flex items-center">
                  <Wallet className="w-4 h-4 mr-2 text-fashion-sage" />
                  Best Prices
                </span>
                <span className="flex items-center">
                  <Truck className="w-4 h-4 mr-2 text-fashion-sage" />
                  Free Shipping ₹999+
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Budget Categories */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Shop by Budget</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Find the perfect pieces within your budget range
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {budgetCategories.map((category, index) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-product group cursor-pointer"
                >
                  <div className="relative overflow-hidden rounded-t-2xl">
                    <img 
                      src={category.image} 
                      alt={category.name}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-smooth"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute top-4 right-4 bg-fashion-sage text-white px-3 py-1 rounded-full text-sm font-medium">
                      {category.priceRange}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-title text-foreground mb-2">{category.name}</h3>
                    <p className="text-muted-foreground text-sm">{category.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Money Saving Tips */}
        <div className="section-padding bg-fashion-cream/30">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Smart Shopping Tips</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Maximize your style while minimizing your spend with these helpful tips
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {savingTips.map((tip, index) => (
                <motion.div
                  key={tip.tip}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-6 text-center"
                >
                  <div className="w-12 h-12 bg-fashion-sage text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {index + 1}
                  </div>
                  <h3 className="text-title text-foreground mb-3">{tip.tip}</h3>
                  <p className="text-muted-foreground text-sm">{tip.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Budget Features */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Why Choose Our Budget Collection</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {budgetFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-8 text-center"
                >
                  <feature.icon className="w-12 h-12 text-fashion-sage mx-auto mb-4" />
                  <h3 className="text-title text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Featured Budget Products */}
        <div className="section-padding bg-fashion-sage/10">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Best Value Picks</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our most popular budget-friendly pieces that offer exceptional value
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {budgetProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ProductCard {...product} />
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-16">
              <motion.button
                className="btn-accent mr-4"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Shop All Budget Items
              </motion.button>
              <motion.button
                className="btn-secondary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                View Sale Items
              </motion.button>
            </div>
          </div>
        </div>

        {/* Student Discount Section */}
        <div className="section-padding bg-gradient-to-br from-fashion-sage/10 to-fashion-cream/20">
          <div className="container-custom">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-display text-foreground mb-6">Student Discount Program</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  We understand that students need stylish clothes on a tight budget. That's why we offer 
                  special discounts and payment options for students across India.
                </p>
                <div className="space-y-4 mb-8">
                  <div className="flex items-start">
                    <Star className="w-6 h-6 text-fashion-sage mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">15% Student Discount</h3>
                      <p className="text-muted-foreground">Valid student ID required for verification</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Wallet className="w-6 h-6 text-fashion-sage mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Pay Later Options</h3>
                      <p className="text-muted-foreground">EMI options starting from ₹500/month</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <RefreshCw className="w-6 h-6 text-fashion-sage mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Extended Returns</h3>
                      <p className="text-muted-foreground">30-day return policy for students</p>
                    </div>
                  </div>
                </div>
                <motion.button
                  className="btn-accent"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Apply for Student Discount
                </motion.button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <img 
                  src={productBlazer} 
                  alt="Student fashion"
                  className="w-full rounded-2xl shadow-large"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-fashion-sage/20 to-transparent rounded-2xl" />
                <div className="absolute top-4 left-4 bg-fashion-sage text-white px-4 py-2 rounded-full font-semibold">
                  15% OFF for Students
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </motion.div>
  );
};

export default BudgetFriendly;