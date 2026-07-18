import { motion } from 'framer-motion';
import { Mail, Gift } from 'lucide-react';
import { useState } from 'react';
import { showSuccess, showError } from "@/utils/toastService";
const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setEmail('');
      }, 3000);
    }
  };

  return (
    <section className="section-padding bg-gradient-to-r from-fashion-brown to-fashion-terracotta">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto text-center">
          {/* Icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-8"
          >
            <Mail className="w-8 h-8 text-white" />
          </motion.div>

          {/* Heading */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-display text-white mb-4"
          >
            Stay in Style
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-white/90 mb-8 max-w-2xl mx-auto"
          >
            Subscribe to our newsletter and be the first to discover new collections, 
            exclusive offers, and style insights from our fashion experts.
          </motion.p>

          {/* Benefits */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {[
              { icon: Gift, title: '10% Off First Order', desc: 'Welcome gift for new subscribers' },
              { icon: Mail, title: 'Exclusive Previews', desc: 'Early access to new collections' },
              { icon: Gift, title: 'Style Tips', desc: 'Weekly fashion insights & trends' },
            ].map((benefit, index) => (
              <div key={index} className="flex flex-col items-center text-center">
                <benefit.icon className="w-6 h-6 text-fashion-gold mb-3" />
                <h3 className="font-medium text-white mb-2">{benefit.title}</h3>
                <p className="text-sm text-white/80">{benefit.desc}</p>
              </div>
            ))}
          </motion.div>

          {/* Newsletter Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            onSubmit={handleSubmit}
            className="max-w-md mx-auto"
          >
            {!isSubmitted ? (
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-6 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-fashion-gold focus:border-transparent"
                  required
                />
                <motion.button
                  type="submit"
                  className="px-8 py-4 bg-fashion-gold text-fashion-brown font-medium rounded-2xl hover:bg-white hover:text-fashion-brown transition-smooth"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Subscribe
                </motion.button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/10 rounded-2xl p-8 border border-white/20"
              >
                <Gift className="w-8 h-8 text-fashion-gold mx-auto mb-4" />
                <p className="text-white font-medium">Welcome to Élégance!</p>
                <p className="text-white/80 text-sm mt-2">
                  Check your email for your 10% discount code.
                </p>
              </motion.div>
            )}
          </motion.form>

          {/* Privacy Note */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-sm text-white/70 mt-6"
          >
            By subscribing, you agree to our Privacy Policy and consent to receive updates from our company.
          </motion.p>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;