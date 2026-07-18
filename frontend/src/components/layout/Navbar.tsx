import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingCart, User, MoreVertical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = ({ showBrandInNav, navbarTouched }) => {
  const [user, setUser] = useState(null);
  const [circleMenuOpen, setCircleMenuOpen] = useState(false);

  // Fetch user info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("https://api.bzoot.com/api/auth/me", {
          method: "GET",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.data);
        } else setUser(null);
      } catch (err) {
        setUser(null);
      }
    };
    fetchUser();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await fetch("https://api.bzoot.com/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      alert("Logged out!");
    } catch (err) { }
  };

  const getCirclePosition = (index, total, radius) => {
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#F5E9D3] shadow-lg py-3 sm:py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center relative">
        {/* Brand Logo */}
        <Link to="/" className="absolute z-50 md:static left-4 md:left-0">
          <img
            src="https://res.cloudinary.com/dmrzwwfcb/image/upload/v1757429386/B-Zoot_Logo_3_damwmp.png"
            alt="BZOOT Logo"
            className="h-10 sm:h-12 md:h-16 w-auto transition-all duration-500"
          />
        </Link>


        {/* Action Buttons */}
        <div className="flex items-center space-x-2 sm:space-x-3 w-full justify-end relative">
          {/* Search */}
          <Link
            to="/products"
            className="p-2 rounded-full text-black hover:bg-[#B6A386] hover:text-[#000000] transition-all duration-300"
            title="Search"
          >
            <Search size={20} />
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="p-2 rounded-full text-black hover:bg-[#B6A386] hover:text-[#000000] relative transition-all duration-300"
            title="Cart"
          >
            <ShoppingCart size={20} />
            {/* <span className="absolute -top-1 -right-1 bg-[#FFD700] text-[#A67C52] text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              2
            </span> */}
          </Link>

          {/* Desktop Login/Profile */}
          <div className="hidden md:flex items-center relative">
            <Link
              to={user ? "/profile" : "/login"}
              className="flex items-center space-x-2 px-3 py-2 rounded-full font-medium text-black border border-black hover:bg-[#B6A386] hover:text-[#000000] transition-all duration-300"
            >
              {user ? (
                <>
                  <User size={16} />
                  <span className="whitespace-nowrap">
                    {user.name || "Profile"}
                  </span>
                </>
              ) : (
                <span>Login</span>
              )}
            </Link>
          </div>

          {/* Circle Menu (Mobile + Desktop) */}
          <div className="ml-auto relative">
            <button
              className="p-2 rounded-full text-black hover:bg-[#B6A386] hover:text-[#A67C52] transition"
              onClick={() => setCircleMenuOpen(!circleMenuOpen)}
            >
              <MoreVertical size={22} />
            </button>

            <AnimatePresence>
              {circleMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute right-0 top-12 w-48 h-48"
                >
                  {[
                    {
                      label: "Profile",
                      icon: "👤",
                      link: user ? "/profile" : "/login",
                      condition: true,
                    },
                    {
                      label: "Admin",
                      icon: "🛠️",
                      link: "/admin",
                      condition: user?.role === "admin",
                    },
                    {
                      label: "Logout",
                      icon: "🚪",
                      action: handleLogout,
                      condition: user,
                    },
                    {
                      label: "Luxury",
                      icon: "💎", // diamond = luxury
                      link: "/luxury",
                      condition: true,
                    },
                    {
                      label: "Premium",
                      icon: "✨", // shining star = premium
                      link: "/exclusive",
                      condition: true,
                    },
                    {
                      label: "General",
                      icon: "🛍️", // shopping bag = general
                      link: "/general",
                      condition: true,
                    },
                    {
                      label: "Kolhapuri footwear",
                      icon: "🥿", // sandal = Kolhapuri footwear
                      link: "/kolhapuri-footwear",
                      condition: true,
                    },
                    {
                      label: "Contact",
                      icon: "📞", // phone/contact
                      link: "/contact",
                      condition: true,
                    },
                    {
                      label: "About",
                      icon: "ℹ️", // info/about
                      link: "/about",
                      condition: true,
                    },
                  ]

                    .filter((item) => item.condition)
                    .map((item, i, arr) => {
                      const pos = getCirclePosition(i, arr.length, 70);
                      return (
                        <motion.div
                          key={item.label}
                          initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                          animate={{
                            x: pos.x,
                            y: pos.y,
                            opacity: 1,
                            scale: 1,
                          }}
                          exit={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 25,
                          }}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                        >
                          {item.link ? (
                            <Link
                              to={item.link}
                              className="flex items-center justify-center w-12 h-12 rounded-full bg-[#E8D7B7] text-[#A67C52] shadow-lg hover:bg-[#B6A386] transition"
                              onClick={() => setCircleMenuOpen(false)}
                            >
                              {item.icon}
                            </Link>
                          ) : (
                            <button
                              onClick={() => {
                                item.action?.();
                                setCircleMenuOpen(false);
                              }}
                              className="flex items-center justify-center w-12 h-12 rounded-full bg-[#FFD700] text-[#A67C52] shadow-lg hover:bg-[#FFD700] transition"
                            >
                              {item.icon}
                            </button>
                          )}
                        </motion.div>
                      );
                    })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
