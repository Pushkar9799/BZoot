import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import ProductCard from '@/components/ui/ProductCard';
import { Briefcase, Heart, Shield, Leaf, Award, Users } from 'lucide-react';
import productBlazer from '@/assets/product-blazer.jpg';
import productAccessories from '@/assets/product-accessories.jpg';
import { showSuccess, showError } from "@/utils/toastService";

const LeatherBags = () => {
  const leatherProducts = [
    {
      id: '1',
      name: 'Handcrafted Leather Tote',
      price: 3500,
      originalPrice: 4500,
      image: productAccessories,
      category: 'Handbags',
      isNew: true,
    },
    {
      id: '2',
      name: 'Professional Laptop Bag',
      price: 2800,
      image: productBlazer,
      category: 'Office Bags',
    },
    {
      id: '3',
      name: 'Vintage Crossbody Bag',
      price: 1950,
      originalPrice: 2800,
      image: productAccessories,
      category: 'Casual Bags',
    },
    {
      id: '4',
      name: 'Leather Wallet Collection',
      price: 850,
      image: productBlazer,
      category: 'Wallets',
      isNew: true,
    },
  ];

  const leatherTypes = [
    {
      name: 'Genuine Leather',
      description: 'High-quality full-grain leather that ages beautifully',
      features: ['Durable', 'Natural texture', 'Develops patina'],
      image: productAccessories,
    },
    {
      name: 'Buffalo Leather',
      description: 'Strong and resilient leather perfect for daily use',
      features: ['Water resistant', 'Scratch resistant', 'Long-lasting'],
      image: productBlazer,
    },
    {
      name: 'Goat Leather',
      description: 'Soft and flexible leather with fine grain',
      features: ['Lightweight', 'Smooth finish', 'Easy maintenance'],
      image: productAccessories,
    },
  ];

  const craftingProcess = [
    {
      step: '01',
      title: 'Leather Selection',
      description: 'We source premium leather from certified tanneries across India',
    },
    {
      step: '02',
      title: 'Design & Cutting',
      description: 'Expert craftsmen cut each piece following traditional patterns',
    },
    {
      step: '03',
      title: 'Hand Stitching',
      description: 'Meticulous hand-stitching ensures durability and style',
    },
    {
      step: '04',
      title: 'Finishing Touches',
      description: 'Final polishing and quality checks before packaging',
    },
  ];

  const bagCategories = [
    {
      name: 'Office & Professional',
      count: '45+ Designs',
      description: 'Laptop bags, briefcases, and professional totes',
      image: productBlazer,
      priceRange: '₹2,000 - ₹8,000',
    },
    {
      name: 'Casual & Daily Use',
      count: '60+ Designs',
      description: 'Handbags, crossbody bags, and shoulder bags',
      image: productAccessories,
      priceRange: '₹1,500 - ₹5,000',
    },
    {
      name: 'Travel & Adventure',
      count: '25+ Designs',
      description: 'Duffle bags, backpacks, and travel accessories',
      image: productBlazer,
      priceRange: '₹3,000 - ₹12,000',
    },
    {
      name: 'Wallets & Small Goods',
      count: '35+ Designs',
      description: 'Wallets, card holders, and coin purses',
      image: productAccessories,
      priceRange: '₹500 - ₹2,500',
    },
  ];

  const leatherFeatures = [
    {
      icon: Shield,
      title: 'Genuine Leather',
      description: 'Only authentic leather from verified sources',
    },
    {
      icon: Award,
      title: 'Master Craftsmanship',
      description: 'Handcrafted by skilled artisans with years of experience',
    },
    {
      icon: Leaf,
      title: 'Eco-Friendly Process',
      description: 'Sustainably sourced and environmentally conscious production',
    },
    {
      icon: Users,
      title: 'Artisan Support',
      description: 'Supporting local leather craftsmen and their families',
    },
    {
      icon: Heart,
      title: 'Lifetime Care',
      description: 'Free maintenance tips and repair service guidance',
    },
    {
      icon: Briefcase,
      title: 'Versatile Designs',
      description: 'From formal to casual, we have bags for every occasion',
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
        <div className="bg-gradient-to-br from-fashion-brown/20 to-fashion-cream/40 py-24">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="flex items-center justify-center mb-6">
                <Briefcase className="w-12 h-12 text-fashion-brown mr-4" />
                <h1 className="text-hero text-foreground">Premium Leather Bags</h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                Discover our exquisite collection of handcrafted leather bags made by skilled Indian artisans. 
                Each piece combines traditional craftsmanship with contemporary design for the modern Indian lifestyle.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center">
                  <Shield className="w-4 h-4 mr-2 text-fashion-brown" />
                  100% Genuine Leather
                </span>
                <span className="flex items-center">
                  <Award className="w-4 h-4 mr-2 text-fashion-brown" />
                  Handcrafted Quality
                </span>
                <span className="flex items-center">
                  <Heart className="w-4 h-4 mr-2 text-fashion-brown" />
                  Made in India
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bag Categories */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Shop by Category</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Find the perfect leather bag for every occasion and need
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {bagCategories.map((category, index) => (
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
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-lg font-playfair font-semibold mb-1">{category.name}</h3>
                      <p className="text-fashion-gold text-sm">{category.count}</p>
                    </div>
                    <div className="absolute top-4 right-4 bg-fashion-brown text-white px-3 py-1 rounded-full text-xs">
                      {category.priceRange}
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-muted-foreground text-sm">{category.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Leather Types */}
        <div className="section-padding bg-fashion-cream/30">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Types of Leather We Use</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Understanding the different types of leather helps you choose the perfect bag
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {leatherTypes.map((type, index) => (
                <motion.div
                  key={type.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant overflow-hidden"
                >
                  <img 
                    src={type.image} 
                    alt={type.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-title text-foreground mb-3">{type.name}</h3>
                    <p className="text-muted-foreground mb-4">{type.description}</p>
                    <div className="space-y-2">
                      {type.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center text-sm">
                          <div className="w-2 h-2 bg-fashion-brown rounded-full mr-3" />
                          <span className="text-muted-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Crafting Process */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Our Crafting Process</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Each bag goes through a meticulous process ensuring quality and durability
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {craftingProcess.map((process, index) => (
                <motion.div
                  key={process.step}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 bg-fashion-brown text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {process.step}
                  </div>
                  <h3 className="text-title text-foreground mb-3">{process.title}</h3>
                  <p className="text-muted-foreground">{process.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="section-padding bg-fashion-brown/10">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Why Choose Our Leather Bags</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {leatherFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-8 text-center"
                >
                  <feature.icon className="w-12 h-12 text-fashion-brown mx-auto mb-4" />
                  <h3 className="text-title text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Featured Products */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Featured Leather Bags</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our most popular handcrafted leather bags loved by customers across India
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {leatherProducts.map((product, index) => (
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
                Shop All Leather Bags
              </motion.button>
              <motion.button
                className="btn-secondary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Customization Options
              </motion.button>
            </div>
          </div>
        </div>

        {/* Care Instructions */}
        <div className="section-padding bg-gradient-to-br from-fashion-cream/30 to-fashion-brown/10">
          <div className="container-custom">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-display text-foreground mb-6">Leather Care Guide</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  Proper care ensures your leather bag will last for years and develop a beautiful patina over time.
                </p>
                <div className="space-y-4 mb-8">
                  <div className="flex items-start">
                    <Shield className="w-6 h-6 text-fashion-brown mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Regular Cleaning</h3>
                      <p className="text-muted-foreground">Wipe with a dry cloth and use leather cleaner monthly</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Leaf className="w-6 h-6 text-fashion-brown mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Conditioning</h3>
                      <p className="text-muted-foreground">Apply leather conditioner every 3-6 months</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Heart className="w-6 h-6 text-fashion-brown mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Storage</h3>
                      <p className="text-muted-foreground">Store in dust bags in a cool, dry place</p>
                    </div>
                  </div>
                </div>
                <motion.button
                  className="btn-accent"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Download Care Guide
                </motion.button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <img 
                  src={productAccessories} 
                  alt="Leather care"
                  className="w-full rounded-2xl shadow-large"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-fashion-brown/20 to-transparent rounded-2xl" />
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </motion.div>
  );
};

export default LeatherBags;