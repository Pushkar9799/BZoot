import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import { Heart, Users, Award, Globe, Leaf, Star } from 'lucide-react';
import productBlazer from '@/assets/product-blazer.jpg';
import productAccessories from '@/assets/product-accessories.jpg';
import { showSuccess, showError } from "@/utils/toastService";

const About = () => {
  const values = [
    {
      icon: Heart,
      title: 'Passion for Leather Craft',
      description: 'We celebrate the rich heritage and timeless art of Indian leather craftsmanship and traditional footware',
    },
    {
      icon: Users,
      title: 'Supporting Craftsmen',
      description: 'Empowering local leather artisans and preserving traditional Kolhapuri and Rajwadi techniques',
    },
    {
      icon: Award,
      title: 'Premium Quality',
      description: 'Committed to delivering only the finest handcrafted leather products that last for generations',
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Bringing authentic Indian leather craftsmanship to customers across India and around the world',
    },
    {
      icon: Leaf,
      title: 'Sustainable Practices',
      description: 'Eco-friendly leather processing and ethical sourcing of premium quality raw materials',
    },
    {
      icon: Star,
      title: 'Customer Satisfaction',
      description: 'Creating exceptional handcrafted experiences that exceed customer expectations every time',
    },
  ];

  const team = [
    {
      name: 'Kavita Pande',
      role: 'Director & Founder',
      description: 'Empowering mothers: nurturing daughters, embracing fitness, balancing daily duties, and following passion with heart.',
      image: 'https://res.cloudinary.com/dmrzwwfcb/image/upload/v1758565873/KavitaMamImage_zrybis.jpg',
    },
    {
      name: 'Rahul Patil',
      role: 'Product Manager',
      description: '15+ year exp in Sales and marketing With expertise in brand Building eager to provide best and quality product to market in affordable price',
      image: 'https://res.cloudinary.com/dmrzwwfcb/image/upload/v1758566219/RahulBhaiyaImage_gqddib.jpg',
    }
  ];

  const milestones = [
    {
      year: '2018',
      title: 'BZoot Founded',
      description: 'Started with a vision to revive traditional Indian leather craftsmanship',
    },
    {
      year: '2019',
      title: 'Craftsman Network',
      description: 'Established partnerships with 100+ skilled leather artisans across Maharashtra',
    },
    {
      year: '2020',
      title: 'Digital Expansion',
      description: 'Launched online platform to reach customers nationwide',
    },
    {
      year: '2021',
      title: 'Kolhapuri Specialization',
      description: 'Mastered the authentic Kolhapuri chappal making techniques',
    },
    {
      year: '2022',
      title: 'Rajwadi Collection',
      description: 'Introduced premium Rajwadi footwear line with royal craftsmanship',
    },
    {
      year: '2023',
      title: 'Artisan Empowerment',
      description: 'Supported 300+ leather craftsman families across rural India',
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
      
      <main className="pt-5">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-fashion-sage/20 to-fashion-cream/40 py-24">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h1 className="text-hero text-foreground mb-6">About BZoot</h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                We are passionate about preserving India's rich leather craftsmanship heritage, specializing in 
                authentic Kolhapuri and Rajwadi footwear. Our journey is about celebrating traditional techniques 
                while creating contemporary handcrafted leather products that stand the test of time.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center">
                  <Heart className="w-4 h-4 mr-2 text-fashion-sage" />
                  Handcrafted with Love
                </span>
                <span className="flex items-center">
                  <Users className="w-4 h-4 mr-2 text-fashion-sage" />
                  Supporting Artisans
                </span>
                <span className="flex items-center">
                  <Award className="w-4 h-4 mr-2 text-fashion-sage" />
                  Premium Quality
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Our Story */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-display text-foreground mb-6">Our Story</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  BZoot was born from a deep appreciation for India's incredible leather craftsmanship heritage. Founded in 2018 by 
                  Kavita Pandey, our brand started as a mission to preserve the dying art of traditional Kolhapuri and 
                  Rajwadi footwear making while bringing these timeless creations to modern customers.
                </p>
                <p className="text-lg text-muted-foreground mb-6">
                  What began as a passion for authentic craftsmanship has grown into a platform that connects master 
                  leather artisans from Maharashtra and Rajasthan with discerning customers worldwide. We believe that 
                  every pair tells a story – of skilled hands, time-honored techniques, and cultural heritage.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Star className="w-6 h-6 text-fashion-sage mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Our Mission</h3>
                      <p className="text-muted-foreground">To preserve traditional leather craftsmanship while creating sustainable livelihoods for artisans</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Globe className="w-6 h-6 text-fashion-sage mr-3 mt-1" />
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Our Vision</h3>
                      <p className="text-muted-foreground">To be the leading brand for authentic handcrafted Indian leather products globally</p>
                    </div>
                  </div>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <img 
                  src="https://res.cloudinary.com/dmrzwwfcb/image/upload/v1757429386/B-Zoot_Logo_1_k3sntt.png" 
                  alt="Our story"
                  className="w-full rounded-2xl shadow-large"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-fashion-sage/20 to-transparent rounded-2xl" />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Our Values */}
        <div className="section-padding bg-fashion-cream/30">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Our Values</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                The principles that guide everything we do and shape our commitment to craftsmanship excellence
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-8 text-center"
                >
                  <value.icon className="w-12 h-12 text-fashion-sage mx-auto mb-4" />
                  <h3 className="text-title text-foreground mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Meet Our Team */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Meet Our Team</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                The passionate individuals behind BZoot who work tirelessly to bring you the finest handcrafted leather products
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {team.map((member, index) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant overflow-hidden text-center"
                >
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="w-full h-4/5 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-title text-foreground mb-2">{member.name}</h3>
                    <p className="text-fashion-sage font-medium mb-3">{member.role}</p>
                    <p className="text-muted-foreground text-sm">{member.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Our Journey */}
        <div className="section-padding bg-fashion-sage/10">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Our Journey</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Key milestones that have shaped BZoot into what it is today
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {milestones.map((milestone, index) => (
                <motion.div
                  key={milestone.year}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-6"
                >
                  <div className="text-2xl font-bold text-fashion-sage mb-3">{milestone.year}</div>
                  <h3 className="text-title text-foreground mb-3">{milestone.title}</h3>
                  <p className="text-muted-foreground">{milestone.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Artisan Impact */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <img 
                  src={productAccessories} 
                  alt="Artisan impact"
                  className="w-full rounded-2xl shadow-large"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-fashion-sage/20 to-transparent rounded-2xl" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <h2 className="text-display text-foreground mb-6">Empowering Craftsmen</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  At the heart of BZoot is our commitment to supporting the skilled leather craftsmen who create our 
                  exquisite products. We work directly with master artisans specializing in Kolhapuri and Rajwadi 
                  techniques, ensuring fair wages, sustainable practices, and the preservation of traditional methods.
                </p>
                
                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-fashion-sage mb-2">300+</div>
                    <p className="text-muted-foreground">Craftsman Families Supported</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-fashion-sage mb-2">8</div>
                    <p className="text-muted-foreground">States Across India</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-fashion-sage mb-2">15+</div>
                    <p className="text-muted-foreground">Traditional Techniques</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-fashion-sage mb-2">100%</div>
                    <p className="text-muted-foreground">Handcrafted Products</p>
                  </div>
                </div>

                <motion.button
                  className="btn-accent"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Meet Our Craftsmen
                </motion.button>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Sustainability */}
        <div className="section-padding bg-gradient-to-br from-fashion-cream/30 to-fashion-sage/10">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-display text-foreground mb-4">Our Commitment to Sustainability</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                We believe that premium leather craftsmanship should not come at the cost of our environment. 
                That's why we're committed to sustainable and ethical practices at every step of our process.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  title: 'Eco-Friendly Tanning',
                  description: 'Using vegetable tanning processes and eco-friendly leather treatments',
                  icon: '🌱'
                },
                {
                  title: 'Zero Waste Production',
                  description: 'Minimizing waste through efficient cutting and leather scraps recycling',
                  icon: '♻️'
                },
                {
                  title: 'Ethical Sourcing',
                  description: 'Responsibly sourced leather from certified suppliers only',
                  icon: '🌍'
                },
                {
                  title: 'Sustainable Packaging',
                  description: 'Biodegradable and recyclable packaging materials for all shipments',
                  icon: '📦'
                }
              ].map((initiative, index) => (
                <motion.div
                  key={initiative.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-6 text-center"
                >
                  <div className="text-4xl mb-4">{initiative.icon}</div>
                  <h3 className="text-title text-foreground mb-3">{initiative.title}</h3>
                  <p className="text-muted-foreground text-sm">{initiative.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Join Our Journey */}
        <div className="section-padding bg-background">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h2 className="text-display text-foreground mb-6">Join Our Journey</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                We invite you to be part of our story. When you choose BZoot, you're not just buying footwear – 
                you're supporting craftsmen, preserving traditions, and investing in authentic handcrafted excellence 
                that will last for generations.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <motion.button
                  className="btn-accent"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Shop Our Collection
                </motion.button>
                <motion.button
                  className="btn-secondary"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Subscribe to Newsletter
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </motion.div>
  );
};

export default About;
