import React, { useState, useEffect } from "react";
import {
  User,
  Phone,
  ShoppingCart,
  Shield,
  Clock,
  Package,
  LogOut,
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { showSuccess, showError } from "@/utils/toastService";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
  }),
};

const Profile = () => {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const getFirstName = (fullName: string) => {
    if (!fullName) return "User";
    return fullName.split(" ")[0];
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch(
          "https://api.bzoot.com/api/user/profile",
          { method: "GET", credentials: "include" }
        );
        const result = await response.json();
        if (!response.ok || !result.success)
          throw new Error("Failed to fetch user profile");
        setUserData(result.data);
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserProfile();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch("https://api.bzoot.com/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.message || "Logout failed");
      navigate("/");
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const StatusBadge = ({ isActive, label }: any) => (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {isActive ? "✓" : "✗"} {label}
    </span>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 animate-pulse">
        Loading profile...
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600">
        Failed to load user profile.
      </div>
    );
  }

  const displayName =
  userData?.firstName || userData?.lastName
    ? `${userData.firstName || ""} ${userData.lastName || ""}`.trim()
    : "User";


  return (
    <section className="relative min-h-screen bg-gradient-to-br from-background to-fashion-cream/30 py-12 px-4">
      <div className="container-custom w-full space-y-8">
        {/* Header */}
        <motion.div
          className="bg-white border border-gray-200 rounded-2xl shadow-md p-6 flex items-center gap-4"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <div className="bg-fashion-gold/10 p-4 rounded-full">
            <User className="h-8 w-8 text-fashion-brown" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-fashion-brown">
              Hello, {displayName}
            </h1>
            <p className="text-gray-500">Account Overview</p>
          </div>
        </motion.div>

        {/* Grid Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: "Contact Information",
              icon: <Phone className="h-5 w-5 mr-2 text-fashion-brown" />,
              content: (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone</span>
                    <span className="font-medium text-gray-900">
                      {userData.phone}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Verified</span>
                    <StatusBadge
                      isActive={userData.isPhoneVerified}
                      label="Phone Verified"
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Role</span>
                    <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-xs uppercase">
                      {userData.role}
                    </span>
                  </div>
                </>
              ),
            },
            {
              title: "Account Status",
              icon: <Shield className="h-5 w-5 mr-2 text-fashion-brown" />,
              content: (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <StatusBadge isActive={userData.isActive} label="Active" />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Login Attempts</span>
                    <span className="font-medium text-gray-900">
                      {userData.loginAttempts}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Version</span>
                    <span className="font-medium text-gray-900">
                      v{userData.__v}
                    </span>
                  </div>
                </>
              ),
            },
            {
              title: "Shopping Activity",
              icon: <ShoppingCart className="h-5 w-5 mr-2 text-fashion-brown" />,
              content: (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cart</span>
                    <span className="bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full text-sm font-medium">
                      {userData.cart?.length || 0} items
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Wishlist</span>
                    <span className="bg-pink-100 text-pink-800 px-2.5 py-0.5 rounded-full text-sm font-medium">
                      {userData.wishlist?.length || 0} items
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Addresses</span>
                    <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-sm font-medium">
                      {userData.addresses?.length || 0}
                    </span>
                  </div>
                </>
              ),
            },
            {
              title: "Activity Timeline",
              icon: <Clock className="h-5 w-5 mr-2 text-fashion-brown" />,
              content: (
                <div className="space-y-4">
                  {[
                    { label: "Last Login", value: userData.lastLogin },
                    { label: "Last Updated", value: userData.updatedAt },
                    { label: "Created At", value: userData.createdAt },
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="flex items-start space-x-3"
                      custom={i}
                      variants={fadeInUp}
                      initial="hidden"
                      animate="visible"
                    >
                      <div className="p-1 rounded-full bg-fashion-gold/10">
                        <Clock className="h-3 w-3 text-fashion-brown" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {item.label}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(item.value)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ),
            },
          ].map(({ title, icon, content }, i) => (
            <motion.div
              key={title}
              className="bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-3"
              custom={i + 1}
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
            >
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                {icon}
                {title}
              </h2>
              {content}
            </motion.div>
          ))}
        </div>

        {/* Quick Summary */}
        <motion.div
          className="bg-white border border-gray-200 rounded-2xl shadow-md p-6 mt-6"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          custom={5}
        >
          <h2 className="text-lg font-semibold text-fashion-brown mb-4">
            Quick Summary
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Cart Items", value: userData.cart?.length || 0 },
              { label: "Login Attempts", value: userData.loginAttempts },
              {
                label: "Phone Verified",
                value: userData.isPhoneVerified ? "✓" : "✗",
                color: userData.isPhoneVerified
                  ? "text-green-600"
                  : "text-red-600",
              },
              {
                label: "Account Active",
                value: userData.isActive ? "✓" : "✗",
                color: userData.isActive ? "text-green-600" : "text-red-600",
              },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="text-center p-4 bg-gray-50 rounded-lg hover:shadow transition-shadow"
              >
                <div
                  className={`text-2xl font-bold ${color || "text-gray-900"}`}
                >
                  {value}
                </div>
                <div className="text-sm text-gray-600">{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Navigation Cards */}
        <motion.div
          className="flex flex-col md:flex-row gap-4 mt-6"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          custom={6}
        >
          <motion.div
            className="flex-1 bg-white border border-gray-200 rounded-2xl shadow-md p-6 cursor-pointer hover:shadow-lg transition flex items-center gap-4"
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate("/orders")}
          >
            <div className="bg-fashion-gold/10 p-3 rounded-full">
              <Package className="h-6 w-6 text-fashion-brown" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">My Orders</h2>
          </motion.div>
        </motion.div>

        {/* Logout */}
        <motion.div className="mt-8 flex justify-center" whileHover={{ scale: 1.05 }}>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-100 text-red-700 hover:bg-red-200 px-6 py-3 rounded-full font-semibold transition"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default Profile;
