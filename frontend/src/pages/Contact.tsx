import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import { Phone, Mail, Clock, MessageCircle, Send } from 'lucide-react';
import { useState } from 'react';
import { showSuccess, showError } from "@/utils/toastService";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  const contactInfo = [
    // { icon: Phone, title: 'Call Us', details: ['+91 8236815587'], description: '24*7' },
    { icon: Mail, title: 'Email Us', details: ['sales@bzoot.com'], description: 'We reply within 48 hours' },
    { icon: Clock, title: 'Business Hours', details: ['24*7'], description: 'All times in IST' }
  ];

  const supportCategories = [
    'General Inquiry',
    'Product Information',
    'Order Status',
    'Return & Exchange',
    'Size Guide Help',
    'Bulk Orders',
    'Artisan Partnership',
    'Media & Press'
  ];

  const offices = [
    {
      city: 'Bhopal',
      address: `1st floor 
Plot no 418 
Indrapuri extension 
Indrapuri Bhopal 
462022`,
      type: 'Main office & Warehouse'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background"
    >
      <Navbar />

      <main className="pt-20">

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-fashion-brown/20 to-fashion-cream/40 py-24">
          <div className="container-custom text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="flex items-center justify-center mb-6">
                <MessageCircle className="w-12 h-12 text-fashion-brown mr-4" />
                <h1 className="text-hero text-foreground">Get in Touch</h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                We'd love to hear from you! Whether you have questions about our products, need styling advice,
                or want to learn more about our artisan partnerships, our team is here to help.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-fashion-brown" /> Quick Response
                </span>
                <span className="flex items-center">
                  <Phone className="w-4 h-4 mr-2 text-fashion-brown" /> Expert Support
                </span>
                <span className="flex items-center">
                  <MessageCircle className="w-4 h-4 mr-2 text-fashion-brown" /> Multiple Channels
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="section-padding bg-background">
          <div className="container-custom text-center mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h2 className="text-display text-foreground mb-4">How to Reach Us</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Choose the most convenient way to connect with our team
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-8">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-elegant p-6 text-center"
                >
                  <info.icon className="w-12 h-12 text-fashion-brown mx-auto mb-4" />
                  <h3 className="text-title text-foreground mb-3">{info.title}</h3>
                  <div className="space-y-1 mb-3">
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-muted-foreground font-medium">{detail}</p>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{info.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Form & Quick Contact */}
        <div className="section-padding bg-fashion-cream/30">
          <div className="container-custom grid grid-cols-1 lg:grid-cols-3 gap-16">

            {/* Contact Form */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="lg:col-span-2">
              <div className="card-elegant p-8">
                <h2 className="text-display text-foreground mb-6">Send us a Message</h2>
                <form onSubmit={handleSubmit} className="space-y-6">

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">Full Name *</label>
                      <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required
                        className="w-full px-4 py-3 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground" placeholder="Your full name" />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">Email Address *</label>
                      <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} required
                        className="w-full px-4 py-3 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground" placeholder="your@email.com" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                      <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground" placeholder="+91 98765 43210" />
                    </div>
                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">Subject *</label>
                      <select id="subject" name="subject" value={formData.subject} onChange={handleInputChange} required
                        className="w-full px-4 py-3 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground">
                        <option value="">Select a category</option>
                        {supportCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">Message *</label>
                    <textarea id="message" name="message" value={formData.message} onChange={handleInputChange} required rows={6}
                      className="w-full px-4 py-3 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground resize-vertical" placeholder="Tell us how we can help you..." />
                  </div>

                  <motion.button type="submit" className="btn-accent flex items-center" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Send className="w-5 h-5 mr-2" /> Send Message
                  </motion.button>
                </form>
              </div>
            </motion.div>

            {/* Quick Contact & FAQ */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="space-y-8">
              {/* Quick Contact */}
              <div className="card-elegant p-6">
                <h3 className="text-title text-foreground mb-4">Quick Contact</h3>
                <div className="space-y-4">
                  <motion.button className="w-full flex items-center justify-center bg-green-600 text-white py-3 rounded-2xl font-medium hover:bg-green-700" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <MessageCircle className="w-5 h-5 mr-2" /> WhatsApp Chat
                  </motion.button>
                  <motion.button className="w-full flex items-center justify-center bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Phone className="w-5 h-5 mr-2" /> Call Now
                  </motion.button>
                </div>
              </div>

              {/* FAQ */}
              <div className="card-elegant p-6">
                <h3 className="text-title text-foreground mb-4">Common Questions</h3>
                <div className="space-y-4">
                  {[
                    'What are your shipping times?',
                    'How do I track my order?',
                    'What is your return policy?',
                    'Do you offer international shipping?',
                    'How can I become an artisan partner?'
                  ].map((question, index) => (
                    <button key={index} className="text-left w-full text-sm text-muted-foreground hover:text-foreground transition-smooth">{question}</button>
                  ))}
                </div>
                <motion.button className="mt-4 text-fashion-brown font-medium hover:underline" whileHover={{ scale: 1.05 }}>
                  View All FAQs →
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Offices */}
        <div className="section-padding bg-background">
          <div className="container-custom text-center mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h2 className="text-display text-foreground mb-4">Visit Our Stores</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Experience भारतीय शैली in person at our beautiful stores across India
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
              {offices.map((office, index) => (
                <motion.div key={office.city} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }} className="card-elegant overflow-hidden">
                  <div className="h-48 bg-gradient-to-br from-fashion-brown/20 to-fashion-cream/40" />
                  <div className="p-6">
                    <h3 className="text-title text-foreground mb-2">{office.city}</h3>
                    <p className="text-fashion-brown font-medium mb-2">{office.type}</p>
                    <p className="text-muted-foreground mb-4 whitespace-pre-line">{office.address}</p>
                    <motion.button className="text-fashion-brown font-medium hover:underline" whileHover={{ scale: 1.05 }}>
                      Get Directions →
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Support Promise */}
        <div className="section-padding bg-gradient-to-br from-fashion-brown/10 to-fashion-cream/20">
          <div className="container-custom text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h2 className="text-display text-foreground mb-6">Our Support Promise</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                We're committed to providing exceptional customer service. Our team is dedicated to making your 
                भारतीय शैली experience delightful from start to finish.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-fashion-brown mb-2">24hrs</div>
                  <p className="text-muted-foreground">Average Response Time</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-fashion-brown mb-2">99%</div>
                  <p className="text-muted-foreground">Customer Satisfaction</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-fashion-brown mb-2">7/7</div>
                  <p className="text-muted-foreground">Days Support Available</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

      </main>
    </motion.div>
  );
};

export default Contact;
